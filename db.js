const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root', // change this if needed
  password: 'root1234', // change this to your MySQL root password
  database: 'ace_portal' // change this to your DB name
});

module.exports = pool;
