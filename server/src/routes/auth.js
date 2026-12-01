// Auth routes: register, login, logout, whoami.
// Vulns: SQL injection in login (flag: sqli), weak MD5 password hashing.
const express = require('express');
const crypto = require('crypto');
const pool = require('../db/pool');
const { isFixed } = require('../vuln/flags');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();
const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
const sha256 = (s) => crypto.createHash('sha256').update('vb$' + s).digest('hex');

// Hash used for new accounts: weak MD5 when sqli OFF, salted sha256 when fixed-ish.
async function hashPassword(pw) {
  return (await isFixed('sqli')) ? sha256(pw) : md5(pw);
}
async function verifyPassword(pw, stored) {
  // Accept either scheme so toggling mid-demo doesn't lock out seeded users.
  return stored === md5(pw) || stored === sha256(pw);
}

function setAuthCookie(res, token, fixed) {
  // NOTE: SameSite=Lax over plain http (browsers drop SameSite=None without Secure).
  // The CSRF demo still works: an attacker page served from 127.0.0.1:<any other port>
  // is same-site to the API by host, so Lax sends the cookie on the cross-origin POST.
  // The real difference between modes is the CSRF token check (see /transactions/transfer).
  res.cookie('token', token, {
    httpOnly: fixed, // insecure: readable by JS too (document.cookie) to make XSS theft tangible
    sameSite: 'lax',
    secure: false, // local http lab
    maxAge: 2 * 60 * 60 * 1000,
  });
}

router.post('/register', async (req, res) => {
  const { email, password, full_name } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  try {
    const hash = await hashPassword(password);
    const [r] = await pool.query(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES (?,?,?,?)',
      [email, hash, 'user', full_name || email.split('@')[0]]
    );
    // give every new user an account
    const iban = 'DE' + String(Math.floor(Math.random() * 1e20)).padStart(20, '0').slice(0, 20);
    await pool.query('INSERT INTO accounts (user_id, iban, balance) VALUES (?,?,?)', [r.insertId, iban, 500.0]);
    res.json({ ok: true, id: r.insertId });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const fixed = await isFixed('sqli');
  try {
    let rows;
    if (fixed) {
      // FIXED: parameterized query, then constant-time-ish password check.
      [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
      if (!rows.length || !(await verifyPassword(password, rows[0].password_hash))) {
        return res.status(401).json({ error: 'invalid credentials' });
      }
    } else {
      // INSECURE: raw string concatenation. Classic auth bypass:
      //   email = ' OR '1'='1' --    (password ignored)
      const sql =
        "SELECT * FROM users WHERE email = '" + (email || '') +
        "' AND password_hash = '" + md5(password || '') + "' LIMIT 1";
      [rows] = await pool.query(sql);
      if (!rows.length) return res.status(401).json({ error: 'invalid credentials' });
    }
    const u = rows[0];
    const token = await signToken({ sub: u.id, email: u.email, role: u.role, name: u.full_name });
    setAuthCookie(res, token, fixed);
    res.json({ ok: true, user: { id: u.id, email: u.email, role: u.role, full_name: u.full_name }, token });
  } catch (e) {
    // Error text is intentionally leaked (helps the SQLi demo).
    res.status(500).json({ error: e.message, sqlState: e.sqlState });
  }
});

router.post('/logout', (req, res) => { res.clearCookie('token'); res.json({ ok: true }); });

router.get('/me', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT id, email, role, full_name FROM users WHERE id = ?', [req.user.sub]);
  res.json({ user: rows[0] || req.user });
});

module.exports = router;
