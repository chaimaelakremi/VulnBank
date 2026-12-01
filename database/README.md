# VulnBank — `database/`

> ⚠ **INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY.**

These `.sql` files are the **source of truth** for the VulnBank database. The application
reads data from MariaDB at runtime, but the *structure and seed data* are defined here — so
you can rebuild the whole database from scratch, review every table in one place, or hand the
schema to a grader without running the app.

The database itself lives inside **MariaDB** (service), in the database named by `DB_NAME`
in [`../server/.env`](../server/.env) (default `VulnBank`). It is **not** a folder on disk —
only these scripts that build it are.

## Files

| File | What it is | Run with |
|------|------------|----------|
| `schema.sql` | All `CREATE TABLE` statements for the 7 tables. Idempotent (`IF NOT EXISTS`). | `npm run migrate` |
| `seed.sql` | `INSERT`s for the 3 users, accounts, transactions, tickets, replies, and the 13 security flags (all OFF). | `npm run seed` |
| `reset.sql` | Self-contained: `DROP` every table, recreate the schema, reseed. Returns the lab to a clean default. | `npm run reset` |
| `dump.sql` | A full `mysqldump` of the current database (schema + data), regenerated on demand. | `npm run dump` |

The npm scripts execute these files against the MariaDB in `server/.env` via
`server/scripts/run-sql.js` (so your `DB_HOST/USER/PASS/NAME` are respected). `seed` and
`reset` also regenerate [`../SOLUTIONS.md`](../SOLUTIONS.md).

## The 7 tables

`users` · `accounts` · `transactions` · `tickets` · `ticket_replies` · `documents` · `security_settings`

`security_settings` holds one row per vulnerability (`key`, `enabled`, `label`, `description`).
`enabled = 0` → insecure (default), `enabled = 1` → fixed. The Admin panel flips these live.

## Rebuild from scratch

From the repo root, with MariaDB running and `server/.env` filled in:

```bash
# cleanest full rebuild (drops + recreates + reseeds):
npm run reset

# or step by step:
npm run migrate      # schema.sql  -> creates the tables
npm run seed         # seed.sql    -> inserts the demo data
```

Prefer the raw `mysql` client instead of npm? These are equivalent:

```bash
mysql -h127.0.0.1 -uvulnbank -pvulnbank123 VulnBank < database/schema.sql
mysql -h127.0.0.1 -uvulnbank -pvulnbank123 VulnBank < database/seed.sql
# full reset:
mysql -h127.0.0.1 -uvulnbank -pvulnbank123 VulnBank < database/reset.sql
# restore a dump:
mysql -h127.0.0.1 -uvulnbank -pvulnbank123 VulnBank < database/dump.sql
```

## Regenerate the dump after changing data

`dump.sql` is a snapshot, not a live file. After you change the database and want to capture it:

```bash
npm run dump        # overwrites database/dump.sql with the current state
```

## Seeded logins (passwords are weak unsalted MD5 on purpose)

| Email | Password | Role |
|-------|----------|------|
| `alice@vulnbank.local` | `password123` | user |
| `bob@vulnbank.local` | `hunter2` | user |
| `admin@vulnbank.local` | `admin123` | admin |

## Keep these in sync

`schema.sql` and the schema block inside `reset.sql` describe the same 7 tables; `seed.sql`
and the seed block inside `reset.sql` describe the same data. If you change the schema, update
both `schema.sql` **and** `reset.sql` (then run `npm run dump` to refresh `dump.sql`).
