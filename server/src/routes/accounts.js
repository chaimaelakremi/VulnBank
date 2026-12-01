// Account & statement reads.
// Vuln: IDOR / broken access control (flag: idor) — reads ignore ownership when OFF.
const express = require('express');
const pool = require('../db/pool');
const { isFixed } = require('../vuln/flags');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// List only the caller's own accounts (used by the dashboard).
router.get('/mine', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM accounts WHERE user_id = ?', [req.user.sub]);
  res.json({ accounts: rows });
});

// GET /api/accounts/:id — INSECURE: returns any account by id with no ownership check.
router.get('/:id', requireAuth, async (req, res) => {
  const fixed = await isFixed('idor');
  const [rows] = await pool.query('SELECT * FROM accounts WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'not found' });
  if (fixed && rows[0].user_id !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden: not your account' });
  }
  res.json({ account: rows[0] });
});

// GET /api/statements/:id — statement (transactions) for an account id.
// INSECURE: no ownership check -> read anyone's statement by guessing the id.
router.get('/statements/:id', requireAuth, async (req, res) => {
  const fixed = await isFixed('idor');
  const [acct] = await pool.query('SELECT * FROM accounts WHERE id = ?', [req.params.id]);
  if (!acct.length) return res.status(404).json({ error: 'not found' });
  if (fixed && acct[0].user_id !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden: not your statement' });
  }
  const [tx] = await pool.query('SELECT * FROM transactions WHERE account_id = ? ORDER BY created_at DESC', [req.params.id]);
  res.json({ account: acct[0], transactions: tx });
});

module.exports = router;
