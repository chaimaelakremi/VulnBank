// Transactions: search (SQLi + blind SQLi), transfer (CSRF + race condition + stored XSS note).
const express = require('express');
const pool = require('../db/pool');
const { isFixed } = require('../vuln/flags');
const { requireAuth } = require('../middleware/auth');
const { checkCsrf } = require('../middleware/csrf');

const router = express.Router();

// GET /api/transactions/search?q=...  — search own transactions by note/counterparty.
// INSECURE (sqli OFF): raw concatenation -> UNION-based extraction, error-based, etc.
router.get('/search', requireAuth, async (req, res) => {
  const q = req.query.q || '';
  const fixed = await isFixed('sqli');
  try {
    let rows;
    if (fixed) {
      [rows] = await pool.query(
        `SELECT t.* FROM transactions t JOIN accounts a ON a.id=t.account_id
         WHERE a.user_id = ? AND (t.note LIKE CONCAT('%',?,'%') OR t.counterparty LIKE CONCAT('%',?,'%'))`,
        [req.user.sub, q, q]
      );
    } else {
      const sql =
        `SELECT t.* FROM transactions t JOIN accounts a ON a.id=t.account_id
         WHERE a.user_id = ${Number(req.user.sub)} AND (t.note LIKE '%${q}%' OR t.counterparty LIKE '%${q}%')`;
      [rows] = await pool.query(sql);
    }
    res.json({ results: rows });
  } catch (e) {
    res.status(500).json({ error: e.message, sqlState: e.sqlState });
  }
});

// GET /api/transactions/check?note=...  — Blind SQLi (flag: blind_sqli).
// Returns ONLY {exists:true|false}. Boolean- and time-based extractable:
//   note=x' OR '1'='1         -> true
//   note=x' AND SLEEP(3)-- -   -> delayed response
router.get('/check', requireAuth, async (req, res) => {
  const note = req.query.note || '';
  const fixed = await isFixed('blind_sqli');
  try {
    let rows;
    if (fixed) {
      [rows] = await pool.query('SELECT 1 FROM transactions WHERE note = ? LIMIT 1', [note]);
    } else {
      const sql = `SELECT 1 FROM transactions WHERE note = '${note}' LIMIT 1`;
      [rows] = await pool.query(sql);
    }
    res.json({ exists: rows.length > 0 });
  } catch (e) {
    // Blind: don't leak the error body, just false — forces time/boolean techniques.
    res.json({ exists: false });
  }
});

// POST /api/transactions/transfer  — move money.
// Vulns: CSRF (flag: csrf), race/double-spend (flag: race), stored XSS in note (flag: xss handled on render).
router.post('/transfer', requireAuth, async (req, res) => {
  const csrfFixed = await isFixed('csrf');
  if (csrfFixed && !checkCsrf(req)) {
    return res.status(403).json({ error: 'CSRF token missing or invalid' });
  }
  const { from_account_id, counterparty, amount, note } = req.body || {};
  const amt = Number(amount);
  if (!from_account_id || !counterparty || !(amt > 0)) {
    return res.status(400).json({ error: 'from_account_id, counterparty, positive amount required' });
  }

  const raceFixed = await isFixed('race');
  const conn = await pool.getConnection();
  try {
    // Ownership check always applies for transfers.
    const [owned] = await conn.query('SELECT * FROM accounts WHERE id = ? AND user_id = ?',
      [from_account_id, req.user.sub]);
    if (!owned.length) return res.status(403).json({ error: 'not your account' });

    if (raceFixed) {
      // FIXED: atomic transaction with row lock; balance can't go negative.
      await conn.beginTransaction();
      const [[acct]] = await conn.query('SELECT balance FROM accounts WHERE id = ? FOR UPDATE', [from_account_id]);
      if (Number(acct.balance) < amt) {
        await conn.rollback();
        return res.status(400).json({ error: 'insufficient funds' });
      }
      await conn.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amt, from_account_id]);
      await conn.query('INSERT INTO transactions (account_id, counterparty, amount, note) VALUES (?,?,?,?)',
        [from_account_id, counterparty, -amt, note || '']);
      await conn.commit();
    } else {
      // INSECURE: read-then-write with no lock and a small gap -> concurrent requests double-spend.
      const [[acct]] = await conn.query('SELECT balance FROM accounts WHERE id = ?', [from_account_id]);
      if (Number(acct.balance) < amt) return res.status(400).json({ error: 'insufficient funds' });
      await new Promise((r) => setTimeout(r, 150)); // widen the race window
      await conn.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amt, from_account_id]);
      await conn.query('INSERT INTO transactions (account_id, counterparty, amount, note) VALUES (?,?,?,?)',
        [from_account_id, counterparty, -amt, note || '']);
    }
    const [[fresh]] = await conn.query('SELECT balance FROM accounts WHERE id = ?', [from_account_id]);
    res.json({ ok: true, balance: fresh.balance });
  } catch (e) {
    try { await conn.rollback(); } catch (_) {}
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
