// Catalog of per-vulnerability security flags.
// enabled = 0 (OFF)  -> INSECURE behavior (the vuln works)
// enabled = 1 (ON)   -> FIXED behavior (the vuln is blocked)
const pool = require('../db/pool');

const FLAGS = [
  { key: 'sqli',           label: 'SQL Injection',            description: 'Login & transaction search build raw SQL. ON = parameterized queries.' },
  { key: 'blind_sqli',     label: 'Blind SQL Injection',      description: 'Boolean/time-based search endpoint. ON = parameterized queries.' },
  { key: 'xss',            label: 'Reflected & Stored XSS',   description: 'Ticket replies & notes rendered as raw HTML. ON = sanitize + CSP.' },
  { key: 'cmd_injection',  label: 'Command Injection',        description: 'Admin ping diagnostics via shell. ON = validate IP + no shell.' },
  { key: 'idor',           label: 'IDOR / Broken Access',     description: 'Account & statement reads skip ownership. ON = ownership check.' },
  { key: 'csrf',           label: 'CSRF',                     description: 'Transfers accept cross-site POST. ON = CSRF token + SameSite.' },
  { key: 'jwt',            label: 'JWT Forgery',              description: 'Accepts alg:none & weak secret. ON = strong secret + alg allow-list.' },
  { key: 'mass_assignment',label: 'Mass Assignment',          description: 'PATCH /profile can set role. ON = field allow-list.' },
  { key: 'ssrf',           label: 'SSRF',                     description: 'Verify-account fetches any URL. ON = allow-list + block internal.' },
  { key: 'ssti',           label: 'SSTI → RCE',               description: 'Report generator compiles user input. ON = no template compilation.' },
  { key: 'file_upload',    label: 'Unrestricted Upload',      description: 'KYC upload accepts any file. ON = type/ext checks + safe storage.' },
  { key: 'race',           label: 'Race Condition',           description: 'Transfer allows double-spend. ON = transaction + row lock.' },
  { key: 'misconfig',      label: 'Security Misconfig',       description: 'Permissive CORS + missing headers. ON = allow-list + helmet.' },
];

// Live read of a single flag. Defaults to OFF (insecure) if missing.
async function isFixed(key) {
  const [rows] = await pool.query('SELECT enabled FROM security_settings WHERE `key` = ?', [key]);
  if (!rows.length) return false;
  return Number(rows[0].enabled) === 1;
}

async function allFlags() {
  const [rows] = await pool.query('SELECT `key`, enabled, label, description FROM security_settings ORDER BY `key`');
  return rows.map((r) => ({ key: r.key, enabled: Number(r.enabled) === 1, label: r.label, description: r.description }));
}

module.exports = { FLAGS, isFixed, allFlags };
