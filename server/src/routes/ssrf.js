// SSRF: "verify external account" fetches a user-supplied URL server-side (flag: ssrf).
// INSECURE: fetches anything, including http://127.0.0.1, http://169.254.169.254/ (cloud metadata), file ranges.
// FIXED: allow-list of hosts/schemes + block private/loopback/link-local ranges.
const express = require('express');
const net = require('net');
const dns = require('dns').promises;
const { isFixed } = require('../vuln/flags');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_HOSTS = ['api.vulnbank-partner.example', 'example.com'];

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) ||
           (a === 192 && b === 168) || (a === 169 && b === 254) || a === 0;
  }
  // IPv6 loopback / unique-local / link-local
  return ip === '::1' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80');
}

router.post('/verify-account', requireAuth, async (req, res) => {
  const target = (req.body?.url || '').trim();
  const fixed = await isFixed('ssrf');
  let url;
  try { url = new URL(target); } catch { return res.status(400).json({ error: 'invalid url' }); }

  try {
    if (fixed) {
      if (!['http:', 'https:'].includes(url.protocol)) return res.status(400).json({ error: 'scheme not allowed' });
      if (!ALLOWED_HOSTS.includes(url.hostname)) return res.status(400).json({ error: 'host not in allow-list' });
      // Resolve and re-check to defeat DNS rebinding to internal IPs.
      const addrs = await dns.lookup(url.hostname, { all: true });
      if (addrs.some((a) => isPrivateIp(a.address))) return res.status(400).json({ error: 'resolves to internal range' });
    }
    // INSECURE path does none of the above — it just fetches whatever was asked.
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    const resp = await fetch(url.toString(), { signal: ctrl.signal, redirect: fixed ? 'error' : 'follow' });
    clearTimeout(t);
    const text = (await resp.text()).slice(0, 4000);
    res.json({ ok: true, status: resp.status, body: text });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

module.exports = router;
