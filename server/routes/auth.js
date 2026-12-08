// routes/auth.js
// Customer accounts. Every login and every new account needs a 6-digit code that is sent to the person's email.
//
//   POST /api/register   step 1 of creating an account: check the details, email a code
//   POST /api/login      step 1 of logging in: check the password, email a code
//   POST /api/verify     step 2 (both): the code is right -> the account is made / the login is done -> { token, user }
//   POST /api/resend     send the code again
//   GET  /api/me         who is logged in?
//   POST /api/logout     log out

const express = require("express");
const db = require("../config/db");
const { ADMIN_EMAIL } = require("../config/settings");
const mail = require("../config/mail");
const { hashPassword, checkPassword } = require("../utils/password");
const { startSession, getSession, endSession } = require("../services/sessions");
const { issueCode, reissueCode, checkCode } = require("../services/emailCodes");
const { sendCode } = require("../services/mailer");

const router = express.Router();

// Make a code for this email and send it. Replies to the page that a code is needed.
async function sendAndReply(res, purpose, email, data, status = 200) {
  const made = data === undefined ? reissueCode(purpose, email) : issueCode(purpose, email, data);
  if (made.error) return res.status(400).json({ error: "That code has expired. Please start again." });
  try {
    if (made.code) await sendCode(email, made.code, purpose); // if "wait" is set, a code was sent a moment ago
  } catch (err) {
    console.error("send email:", err.message);
    return res.status(502).json({ error: "Could not send the email. Check the mail settings on the server." });
  }
  res.status(status).json({ needsCode: true, email, purpose, devMode: !mail.enabled, wait: made.wait || 0 });
}

// POST /api/register  body: { name, email, password }  ->  { needsCode: true }   (the account is made after the code)
router.post("/register", async (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 80);
  const email = String(req.body.email || "").trim().toLowerCase().slice(0, 190);
  const password = String(req.body.password || "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Enter your name and a valid email" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  try {
    const [rows] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (rows.length) return res.status(409).json({ error: "That email already has an account" });
    await sendAndReply(res, "register", email, { name, passwordHash: hashPassword(password) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not start the sign-up" });
  }
});

// POST /api/login  body: { email, password }  ->  { needsCode: true }
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  try {
    const [rows] = await db.query("SELECT id, name, email, password_hash, is_admin FROM users WHERE email = ?", [email]);
    // Same message for "no such email" and "wrong password", so nobody can find out which emails exist.
    if (!rows.length || !checkPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    const u = rows[0];
    const isAdmin = !!u.is_admin || u.email === ADMIN_EMAIL;
    if (isAdmin && !u.is_admin) await db.query("UPDATE users SET is_admin = 1 WHERE id = ?", [u.id]);
    await sendAndReply(res, "login", email, { user: { id: u.id, name: u.name, email: u.email, isAdmin } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not log in" });
  }
});

// POST /api/verify  body: { email, code, purpose: "login" | "register" }  ->  { token, user }
router.post("/verify", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const purpose = req.body.purpose === "register" ? "register" : "login";
  const result = checkCode(purpose, email, req.body.code);
  if (result.error === "wrong") {
    return res.status(401).json({ error: `That code is not right. ${result.left} ${result.left === 1 ? "try" : "tries"} left.` });
  }
  if (result.error === "locked") return res.status(429).json({ error: "Too many wrong codes. Please start again." });
  if (result.error) return res.status(400).json({ error: "That code has expired. Please start again." });

  try {
    let user;
    if (purpose === "login") {
      user = result.data.user;
    } else {
      const { name, passwordHash } = result.data;
      const isAdmin = email === ADMIN_EMAIL;
      const [ins] = await db.query("INSERT INTO users (name, email, password_hash, is_admin) VALUES (?, ?, ?, ?)", [
        name, email, passwordHash, isAdmin ? 1 : 0,
      ]);
      user = { id: ins.insertId, name, email, isAdmin };
    }
    res.status(purpose === "register" ? 201 : 200).json({
      token: startSession(user),
      user: { name: user.name, email: user.email, isAdmin: user.isAdmin },
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "That email already has an account" });
    console.error(err);
    res.status(500).json({ error: "Could not finish. Please try again." });
  }
});

// POST /api/resend  body: { email, purpose }  ->  { needsCode: true, wait }
router.post("/resend", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const purpose = req.body.purpose === "register" ? "register" : "login";
  await sendAndReply(res, purpose, email, undefined);
});

// GET /api/me: who is logged in? Used when the page opens, to keep you logged in after a refresh.
router.get("/me", (req, res) => {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: "Not logged in" });
  res.json({ user: { name: s.name, email: s.email, isAdmin: s.isAdmin } });
});

// POST /api/logout: forget this token.
router.post("/logout", (req, res) => {
  endSession(req);
  res.json({ ok: true });
});

module.exports = router;
