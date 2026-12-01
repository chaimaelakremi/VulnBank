// Admin panel routes.
//  - Security settings toggle (live, no restart)
//  - Server diagnostics "ping" -> Command injection (flag: cmd_injection)
//  - Report generator -> SSTI/RCE via nunjucks (flag: ssti)
const express = require('express');
const { execSync } = require('child_process');
const net = require('net');
const nunjucks = require('nunjucks');
const pool = require('../db/pool');
const { isFixed, allFlags } = require('../vuln/flags');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// --- Security settings: anyone authenticated can READ, admin can WRITE ---
router.get('/security', requireAuth, async (req, res) => {
  res.json({ settings: await allFlags() });
});

router.post('/security', requireAdmin, async (req, res) => {
  // Accept { key, enabled } or { settings: [{key,enabled}...] }
  const updates = req.body?.settings || (req.body?.key ? [{ key: req.body.key, enabled: req.body.enabled }] : []);
  if (!updates.length) return res.status(400).json({ error: 'key+enabled or settings[] required' });
  for (const u of updates) {
    await pool.query('UPDATE security_settings SET enabled = ? WHERE `key` = ?', [u.enabled ? 1 : 0, u.key]);
  }
  res.json({ ok: true, settings: await allFlags() });
});

// --- Server diagnostics: ping a host. Command injection when OFF. ---
// INSECURE: user input is interpolated into a shell string.
//   host = 127.0.0.1; id            -> runs `id`
//   host = 127.0.0.1 && whoami      -> runs `whoami`
// FIXED: validate it's a real IP/hostname and never touch a shell.
router.post('/diagnostics/ping', requireAdmin, async (req, res) => {
  const host = (req.body?.host || '').trim();
  const fixed = await isFixed('cmd_injection');
  try {
    if (fixed) {
      if (!net.isIP(host) && !/^[a-zA-Z0-9.-]{1,253}$/.test(host)) {
        return res.status(400).json({ error: 'invalid host' });
      }
      const { execFile } = require('child_process');
      execFile('ping', ['-c', '1', '-W', '1', host], { timeout: 5000 }, (err, stdout, stderr) => {
        res.json({ ok: !err, output: stdout || stderr || (err && err.message) });
      });
    } else {
      // Shell interpolation — the vulnerability.
      const output = execSync(`ping -c 1 -W 1 ${host}`, { timeout: 8000, shell: '/bin/sh' }).toString();
      res.json({ ok: true, output });
    }
  } catch (e) {
    // Even command output on failure is returned, which helps the demo.
    res.json({ ok: false, output: (e.stdout?.toString() || '') + (e.stderr?.toString() || '') + e.message });
  }
});

// --- Report generator: renders a user-supplied template. SSTI/RCE when OFF. ---
// INSECURE: nunjucks.renderString compiles attacker input ->
//   {{ range.constructor("return global.process.mainModule.require('child_process').execSync('id')")() }}
// FIXED: treat the input as plain data; no template compilation of user input.
router.post('/report', requireAdmin, async (req, res) => {
  const { template, title } = req.body || {};
  const fixed = await isFixed('ssti');
  const data = { title: title || 'Monthly Report', bank: 'VulnBank', generated: new Date().toISOString() };
  try {
    let html;
    if (fixed) {
      // No compilation of user input: escape it and drop it into a fixed template.
      const safe = String(template || '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
      html = `<h1>${data.title}</h1><pre>${safe}</pre><footer>${data.bank} — ${data.generated}</footer>`;
    } else {
      const env = new nunjucks.Environment(null, { autoescape: false });
      html = env.renderString(String(template || ''), data);
    }
    res.json({ ok: true, html });
  } catch (e) {
    res.json({ ok: false, error: e.message });
  }
});

module.exports = router;
