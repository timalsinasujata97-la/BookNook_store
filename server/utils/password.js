// utils/password.js
// Passwords are never saved as typed. We save a salted scrypt hash ("salt:hash") instead.

const crypto = require("crypto"); // Node's built-in tools for hashing and random tokens

// Turn a password into "salt:hash" for the database.
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return salt.toString("hex") + ":" + hash.toString("hex");
}

// Check a typed password against the saved "salt:hash".
function checkPassword(password, saved) {
  const [saltHex, hashHex] = saved.split(":");
  const hash = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}

module.exports = { hashPassword, checkPassword };
