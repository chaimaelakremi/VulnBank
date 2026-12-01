// Support tickets with replies.
// Vuln: Stored & reflected XSS (flag: xss) — body_html stored and returned raw when OFF.
const express = require('express');
const pool = require('../db/pool');
const { isFixed } = require('../vuln/flags');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Very small HTML sanitizer for the FIXED path: escape all angle brackets & quotes.
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

router.get('/', requireAuth, async (req, res) => {
  // Users see their own tickets; admin sees all.
  const [rows] = req.user.role === 'admin'
    ? await pool.query('SELECT t.*, u.email FROM tickets t JOIN users u ON u.id=t.user_id ORDER BY t.id DESC')
    : await pool.query('SELECT * FROM tickets WHERE user_id = ? ORDER BY id DESC', [req.user.sub]);
  res.json({ tickets: rows });
});

router.post('/', requireAuth, async (req, res) => {
  const { subject } = req.body || {};
  if (!subject) return res.status(400).json({ error: 'subject required' });
  const [r] = await pool.query('INSERT INTO tickets (user_id, subject, status) VALUES (?,?,?)',
    [req.user.sub, subject, 'open']);
  res.json({ ok: true, id: r.insertId });
});

router.get('/:id', requireAuth, async (req, res) => {
  const fixed = await isFixed('xss');
  const [t] = await pool.query('SELECT * FROM tickets WHERE id = ?', [req.params.id]);
  if (!t.length) return res.status(404).json({ error: 'not found' });
  if (t[0].user_id !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  const [replies] = await pool.query(
    'SELECT r.*, u.full_name AS author FROM ticket_replies r JOIN users u ON u.id=r.author_id WHERE ticket_id = ? ORDER BY r.id',
    [req.params.id]
  );
  // FIXED: return sanitized HTML. INSECURE: return raw, to be rendered via dangerouslySetInnerHTML.
  const out = replies.map((r) => ({ ...r, body_html: fixed ? escapeHtml(r.body_html) : r.body_html }));
  res.json({ ticket: t[0], replies: out });
});

router.post('/:id/reply', requireAuth, async (req, res) => {
  const { body_html } = req.body || {};
  const fixed = await isFixed('xss');
  const [t] = await pool.query('SELECT * FROM tickets WHERE id = ?', [req.params.id]);
  if (!t.length) return res.status(404).json({ error: 'not found' });
  if (t[0].user_id !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  // FIXED: sanitize on the way IN too. INSECURE: store raw markup (stored XSS).
  const stored = fixed ? escapeHtml(body_html || '') : (body_html || '');
  await pool.query('INSERT INTO ticket_replies (ticket_id, author_id, body_html) VALUES (?,?,?)',
    [req.params.id, req.user.sub, stored]);
  res.json({ ok: true });
});

module.exports = router;
