const path = require('node:path');
const mysql = require('mysql2');
require('dotenv').config({ path: path.join(__dirname, '.env.txt'), quiet: true });

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'FoodWasteManagement'
});

db.connect(err => {
  if (err) {
    console.error('DB connection failed:', err);
  } else {
    console.log('Connected to MySQL');
  }
});

module.exports = db;