// JWT issuing & verification with a live-toggleable vulnerability (flag: jwt).
//
// INSECURE (jwt OFF): weak secret ("secret"), and verification accepts alg "none"
//   (unsigned tokens) as well as HS256 — so an attacker can forge any identity.
// FIXED (jwt ON): strong secret, algorithm allow-list ['HS256'] only.
const jwt = require('jsonwebtoken');
const { isFixed } = require('../vuln/flags');

const WEAK = process.env.JWT_WEAK_SECRET || 'secret';
const STRONG = process.env.JWT_STRONG_SECRET || 'change-me';

async function signToken(payload) {
  const fixed = await isFixed('jwt');
  const secret = fixed ? STRONG : WEAK;
  return jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: '2h' });
}

// Raw base64url -> JSON helper for the insecure alg:none path.
function decodeSegment(seg) {
  return JSON.parse(Buffer.from(seg.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
}

async function verifyToken(token) {
  const fixed = await isFixed('jwt');
  if (fixed) {
    // Only accept properly signed HS256 tokens against the strong secret.
    return jwt.verify(token, STRONG, { algorithms: ['HS256'] });
  }
  // INSECURE: accept alg:none unsigned tokens outright.
  const parts = token.split('.');
  if (parts.length >= 2) {
    try {
      const header = decodeSegment(parts[0]);
      if (header && String(header.alg).toLowerCase() === 'none') {
        return decodeSegment(parts[1]); // trust the payload with NO signature check
      }
    } catch (_) { /* fall through to weak HS256 verify */ }
  }
  // Also accept HS256 signed with the weak, guessable secret.
  return jwt.verify(token, WEAK, { algorithms: ['HS256', 'none'] });
}

// Express middleware: populate req.user from the auth cookie (or Bearer header).
async function requireAuth(req, res, next) {
  const token = req.cookies?.token || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'not authenticated' });
  try {
    req.user = await verifyToken(token);
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid token', detail: e.message });
  }
}

async function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') return res.status(403).json({ error: 'admin only' });
    next();
  });
}

module.exports = { signToken, verifyToken, requireAuth, requireAdmin };
