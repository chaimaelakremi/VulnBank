// Execute a .sql file against the MariaDB defined in server/.env.
// Usage: node scripts/run-sql.js ../database/schema.sql
// Used by the migrate / seed / reset npm scripts so the database/*.sql files
// are the single source of truth for the schema and data.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function main() {
  const file = process.argv[2];
  if (!file) { console.error('usage: node run-sql.js <file.sql>'); process.exit(1); }
  const abs = path.resolve(process.cwd(), file);
  if (!fs.existsSync(abs)) { console.error('file not found:', abs); process.exit(1); }
  const sql = fs.readFileSync(abs, 'utf8');

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME || 'VulnBank',
    multipleStatements: true, // the .sql files contain many statements
  });
  try {
    await conn.query(sql);
    console.log(`✓ ran ${path.relative(path.join(__dirname, '..', '..'), abs)} against ${process.env.DB_NAME}`);
  } finally {
    await conn.end();
  }
}

main().catch((e) => { console.error('SQL run failed:', e.message); process.exit(1); });
