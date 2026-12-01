// Profile read/update.
// Vuln: Mass assignment (flag: mass_assignment) — PATCH spreads arbitrary fields when OFF,
//   letting a user set role='admin'. FIXED: explicit field allow-list.
const express = require('express');
const pool = require('../db/pool');
const { isFixed } = require('../vuln/flags');
const { requireAuth, signToken } = require('../middleware/auth');

const router = express.Router();
const ALLOWED = ['full_name', 'email']; // fields a user may legitimately change

router.get('/', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT id, email, role, full_name FROM users WHERE id = ?', [req.user.sub]);
  res.json({ profile: rows[0] });
});

router.patch('/', requireAuth, async (req, res) => {
  const fixed = await isFixed('mass_assignment');
  const body = req.body || {};

  let fields;
  if (fixed) {
    // FIXED: only copy allow-listed keys.
    fields = Object.fromEntries(Object.entries(body).filter(([k]) => ALLOWED.includes(k)));
  } else {
    // INSECURE: accept whatever the client sends, including role.
    fields = { ...body };
    delete fields.id; delete fields.password_hash; // (still can't touch these two)
  }
  const keys = Object.keys(fields);
  if (!keys.length) return res.status(400).json({ error: 'no updatable fields' });

  const set = keys.map((k) => `\`${k}\` = ?`).join(', ');
  const vals = keys.map((k) => fields[k]);
  try {
    await pool.query(`UPDATE users SET ${set} WHERE id = ?`, [...vals, req.user.sub]);
    const [rows] = await pool.query('SELECT id, email, role, full_name FROM users WHERE id = ?', [req.user.sub]);
    // Re-issue a token so a changed role takes effect immediately (makes the demo obvious).
    const u = rows[0];
    const token = await signToken({ sub: u.id, email: u.email, role: u.role, name: u.full_name });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 2 * 60 * 60 * 1000 });
    res.json({ ok: true, profile: u });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
