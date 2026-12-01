// VulnBank API server — INTENTIONALLY VULNERABLE, LOCAL LAB ONLY.
// Binds to 127.0.0.1 only. Do not deploy.
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const path = require('path');
const { isFixed } = require('./vuln/flags');
const { tokenFor } = require('./middleware/csrf');
const { requireAuth } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/accounts');
const txRoutes = require('./routes/transactions');
const ticketRoutes = require('./routes/tickets');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');
const ssrfRoutes = require('./routes/ssrf');
const { router: uploadRoutes, SERVED_DIR } = require('./routes/upload');
const { router: solutionRoutes } = require('./routes/solutions');

const app = express();
const HOST = '127.0.0.1'; // HARD RULE: never 0.0.0.0
const PORT = Number(process.env.PORT || 4000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173';

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// --- Security misconfiguration (flag: misconfig): CORS + security headers ---
app.use(async (req, res, next) => {
  const fixed = await isFixed('misconfig');
  const origin = req.headers.origin;
  if (fixed) {
    // FIXED: strict allow-list; only the known client may use credentials.
    if (origin === CLIENT_ORIGIN) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    }
  } else if (origin) {
    // INSECURE: reflect ANY origin and allow credentials -> any site reads responses.
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// helmet (incl. CSP) only in the fixed path; CSP also gated by the xss flag.
app.use(async (req, res, next) => {
  const misconfigFixed = await isFixed('misconfig');
  const xssFixed = await isFixed('xss');
  if (misconfigFixed) {
    helmet({ contentSecurityPolicy: false })(req, res, () => {
      if (xssFixed) res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; object-src 'none'");
      next();
    });
  } else {
    if (xssFixed) res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; object-src 'none'");
    next();
  }
});

// Persistent lab warning header on every response.
app.use((req, res, next) => {
  res.setHeader('X-Lab-Warning', 'INTENTIONALLY-VULNERABLE-LOCAL-LAB-ONLY-DO-NOT-DEPLOY');
  next();
});

// Static serving of uploaded KYC docs (the insecure sink for the upload vuln).
app.use('/uploads', express.static(SERVED_DIR));

// CSRF token issuance (used by the client when the csrf flag is ON).
app.get('/api/csrf', requireAuth, (req, res) => res.json({ csrfToken: tokenFor(req) }));

// Health / banner info
app.get('/api/health', (req, res) => res.json({ ok: true, lab: 'VulnBank', warning: 'INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', txRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ssrf', ssrfRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/solutions', solutionRoutes);

app.listen(PORT, HOST, () => {
  console.log(`\n  VulnBank API  →  http://${HOST}:${PORT}`);
  console.log('  ⚠  INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY\n');
});
