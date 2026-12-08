// config/mail.js
// Settings for sending the verification-code emails.
//
// Two ways to turn real emails on (use ONE):
//   A) create the file  server/config/mail.local.json  with:
//        { "user": "your.address@gmail.com", "pass": "your-16-letter-app-password" }
//   B) set the environment variables MAIL_USER and MAIL_PASS before starting the server.
//
// If neither is set, the server does NOT send emails: it prints the code in the server terminal instead.
// That is handy for testing and for a demo without internet.
//
// mail.local.json holds a password, so it is listed in .gitignore and never goes to GitHub.

const fs = require("fs");
const path = require("path");

let local = {};
try {
  local = JSON.parse(fs.readFileSync(path.join(__dirname, "mail.local.json"), "utf8"));
} catch {
  // no local file: that is fine
}

const user = process.env.MAIL_USER || local.user || "";
const pass = process.env.MAIL_PASS || local.pass || "";

module.exports = {
  enabled: Boolean(user && pass),
  host: process.env.MAIL_HOST || local.host || "smtp.gmail.com", // Gmail by default
  port: Number(process.env.MAIL_PORT || local.port || 465),
  user,
  pass,
  from: local.from || `Book Nook <${user}>`,
};
