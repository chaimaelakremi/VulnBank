// MariaDB connection pool. Binds only to the DB_HOST from .env (127.0.0.1 by default).
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME || 'VulnBank',
  waitForConnections: true,
  connectionLimit: 10,
  // Needed so the SQL-injection demos can run stacked/odd statements realistically.
  multipleStatements: false,
});

module.exports = pool;
