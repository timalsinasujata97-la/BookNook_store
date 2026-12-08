// config/db.js
// The connection to MySQL (XAMPP) and the users table.

const mysql = require("mysql2/promise"); // talks to the MySQL database in XAMPP

// A pool keeps a few connections open and reuses them.
const db = mysql.createPool({
  host: "localhost",
  user: "root",        // XAMPP's default user
  password: "",        // XAMPP's default password is empty
  database: "booknook_db",
});

// Create the users table the first time the server starts (nothing happens if it already exists).
db.query(
  `CREATE TABLE IF NOT EXISTS users (
     id INT AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(80) NOT NULL,
     email VARCHAR(190) NOT NULL UNIQUE,
     password_hash VARCHAR(255) NOT NULL,
     is_admin TINYINT(1) NOT NULL DEFAULT 0,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   )`
)
  // If the table was made by an older version, add the is_admin column (the error for 'already there' is ignored).
  .then(() => db.query("ALTER TABLE users ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0"))
  .catch((err) => {
    if (err.code !== "ER_DUP_FIELDNAME") console.error("users table setup:", err.message);
  });

module.exports = db;
