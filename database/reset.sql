-- VulnBank — reset.sql
-- One-shot: DROP all tables, recreate the schema, and reseed the demo data.
-- Use this to return the lab to a clean default state (all flags OFF).
-- Run via: npm run reset
--
-- ⚠ INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS ticket_replies;
DROP TABLE IF EXISTS tickets;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS security_settings;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------- schema (mirrors database/schema.sql) ----------
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','admin') NOT NULL DEFAULT 'user',
  full_name     VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE accounts (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  user_id  INT NOT NULL,
  iban     VARCHAR(34) NOT NULL UNIQUE,
  balance  DECIMAL(14,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_accounts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE transactions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  account_id    INT NOT NULL,
  counterparty  VARCHAR(255) NOT NULL,
  amount        DECIMAL(14,2) NOT NULL,
  note          TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tx_account FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE tickets (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  subject     VARCHAR(255) NOT NULL,
  status      ENUM('open','pending','closed') NOT NULL DEFAULT 'open',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tickets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ticket_replies (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id   INT NOT NULL,
  author_id   INT NOT NULL,
  body_html   TEXT NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_replies_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE documents (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  filename    VARCHAR(255) NOT NULL,
  path        VARCHAR(512) NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_docs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE security_settings (
  `key`        VARCHAR(64) PRIMARY KEY,
  enabled      TINYINT(1) NOT NULL DEFAULT 0,
  label        VARCHAR(255) NOT NULL DEFAULT '',
  description  VARCHAR(512) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- seed (mirrors database/seed.sql) ----------
INSERT INTO users (id, email, password_hash, role, full_name) VALUES
  (1, 'alice@vulnbank.local', '482c811da5d5b4bc6d497ffa98491e38', 'user',  'Alice Martin'),
  (2, 'bob@vulnbank.local',   '2ab96390c7dbe3439de74d0c9b0b1767', 'user',  'Bob Chen'),
  (3, 'admin@vulnbank.local', '0192023a7bbd73250516f069df18b500', 'admin', 'Site Administrator');

INSERT INTO accounts (id, user_id, iban, balance) VALUES
  (1, 1, 'DE89370400440532013000',  8450.75),
  (2, 2, 'DE89370400440532013001',   320.10),
  (3, 3, 'DE89370400440532013002', 100000.00);

INSERT INTO transactions (account_id, counterparty, amount, note) VALUES
  (1, 'Spotify AB',        -9.99,   'Monthly subscription'),
  (1, 'ACME Payroll',      3200.00, 'Salary October'),
  (1, 'Whole Foods',       -74.20,  'Groceries'),
  (2, 'Steam',             -59.99,  'Game purchase'),
  (2, 'ACME Payroll',      2800.00, 'Salary October'),
  (3, 'Internal Transfer', 5000.00, 'Treasury top-up');

INSERT INTO tickets (id, user_id, subject, status) VALUES
  (1, 1, 'Card declined abroad',   'open'),
  (2, 2, 'Dispute a charge',       'pending'),
  (3, 3, 'Internal: KYC backlog',  'open');

INSERT INTO ticket_replies (ticket_id, author_id, body_html) VALUES
  (1, 1, '<p>Hi, I need help with: Card declined abroad.</p>'),
  (2, 2, '<p>Hi, I need help with: Dispute a charge.</p>'),
  (3, 3, '<p>Hi, I need help with: Internal: KYC backlog.</p>');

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
