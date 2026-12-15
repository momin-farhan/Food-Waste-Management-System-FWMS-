const path = require('node:path');
const mysql = require('mysql2');
require('dotenv').config({ path: path.join(__dirname, '.env.txt'), quiet: true });

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'FoodWasteManagement',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

db.getConnection((err, conn) => {
  if (err) {
    console.error('DB connection failed:', err);
  } else {
    console.log('Connected to MySQL');
    conn.release();
  }
});

module.exports = db;
