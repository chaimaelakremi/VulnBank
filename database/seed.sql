-- VulnBank — seed.sql
-- Source of truth for the demo data: 3 users, their accounts, transactions,
-- tickets + one reply each, and the 13 security flags (all OFF = vulnerable).
-- Passwords use WEAK unsalted MD5 on purpose (insecure mode).
-- Run via: npm run seed   (expects an empty schema; run migrate first).
--
-- Plaintext passwords (for reference):
--   alice@vulnbank.local = password123   (md5 482c811da5d5b4bc6d497ffa98491e38)
--   bob@vulnbank.local   = hunter2        (md5 2ab96390c7dbe3439de74d0c9b0b1767)
--   admin@vulnbank.local = admin123       (md5 0192023a7bbd73250516f069df18b500)
--
-- ⚠ INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY.

-- Users (ids 1=alice, 2=bob, 3=admin)
INSERT INTO users (id, email, password_hash, role, full_name) VALUES
  (1, 'alice@vulnbank.local', '482c811da5d5b4bc6d497ffa98491e38', 'user',  'Alice Martin'),
  (2, 'bob@vulnbank.local',   '2ab96390c7dbe3439de74d0c9b0b1767', 'user',  'Bob Chen'),
  (3, 'admin@vulnbank.local', '0192023a7bbd73250516f069df18b500', 'admin', 'Site Administrator');

-- Accounts (ids 1=alice, 2=bob, 3=admin)
INSERT INTO accounts (id, user_id, iban, balance) VALUES
  (1, 1, 'DE89370400440532013000',  8450.75),
  (2, 2, 'DE89370400440532013001',   320.10),
  (3, 3, 'DE89370400440532013002', 100000.00);

-- Transactions
INSERT INTO transactions (account_id, counterparty, amount, note) VALUES
  (1, 'Spotify AB',        -9.99,   'Monthly subscription'),
  (1, 'ACME Payroll',      3200.00, 'Salary October'),
  (1, 'Whole Foods',       -74.20,  'Groceries'),
  (2, 'Steam',             -59.99,  'Game purchase'),
  (2, 'ACME Payroll',      2800.00, 'Salary October'),
  (3, 'Internal Transfer', 5000.00, 'Treasury top-up');

-- Tickets (ids 1=alice, 2=bob, 3=admin)
INSERT INTO tickets (id, user_id, subject, status) VALUES
  (1, 1, 'Card declined abroad',   'open'),
  (2, 2, 'Dispute a charge',       'pending'),
  (3, 3, 'Internal: KYC backlog',  'open');

-- One opening reply per ticket
INSERT INTO ticket_replies (ticket_id, author_id, body_html) VALUES
  (1, 1, '<p>Hi, I need help with: Card declined abroad.</p>'),
  (2, 2, '<p>Hi, I need help with: Dispute a charge.</p>'),
  (3, 3, '<p>Hi, I need help with: Internal: KYC backlog.</p>');

-- Security flags — all OFF (0 = vulnerable). Labels/descriptions match the Admin panel.
INSERT INTO security_settings (`key`, enabled, label, description) VALUES
  ('sqli',            0, 'SQL Injection',          'Login & transaction search build raw SQL. ON = parameterized queries.'),
  ('blind_sqli',      0, 'Blind SQL Injection',    'Boolean/time-based search endpoint. ON = parameterized queries.'),
  ('xss',             0, 'Reflected & Stored XSS', 'Ticket replies & notes rendered as raw HTML. ON = sanitize + CSP.'),
  ('cmd_injection',   0, 'Command Injection',      'Admin ping diagnostics via shell. ON = validate IP + no shell.'),
  ('idor',            0, 'IDOR / Broken Access',   'Account & statement reads skip ownership. ON = ownership check.'),
  ('csrf',            0, 'CSRF',                   'Transfers accept cross-site POST. ON = CSRF token + SameSite.'),
  ('jwt',             0, 'JWT Forgery',            'Accepts alg:none & weak secret. ON = strong secret + alg allow-list.'),
  ('mass_assignment', 0, 'Mass Assignment',        'PATCH /profile can set role. ON = field allow-list.'),
  ('ssrf',            0, 'SSRF',                   'Verify-account fetches any URL. ON = allow-list + block internal.'),
  ('ssti',            0, 'SSTI → RCE',             'Report generator compiles user input. ON = no template compilation.'),
  ('file_upload',     0, 'Unrestricted Upload',    'KYC upload accepts any file. ON = type/ext checks + safe storage.'),
  ('race',            0, 'Race Condition',         'Transfer allows double-spend. ON = transaction + row lock.'),
  ('misconfig',       0, 'Security Misconfig',     'Permissive CORS + missing headers. ON = allow-list + helmet.');
