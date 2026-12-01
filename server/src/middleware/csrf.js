// Minimal double-submit CSRF token. Only enforced when the csrf flag is ON.
const crypto = require('crypto');

// Deterministic-per-session token derived from the auth cookie, issued via /api/csrf.
function tokenFor(req) {
  const token = req.cookies?.token || 'anon';
  return crypto.createHash('sha256').update('csrf$' + token).digest('hex').slice(0, 32);
}

// Valid if the header/body token matches the expected value (double-submit).
function checkCsrf(req) {
  const provided = req.headers['x-csrf-token'] || req.body?._csrf;
  return provided && provided === tokenFor(req);
}

module.exports = { tokenFor, checkCsrf };
