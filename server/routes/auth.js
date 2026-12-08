// routes/auth.js
// Customer accounts.
//   POST /api/register   create an account
//   POST /api/login      log in
//   GET  /api/me         who is logged in?
//   POST /api/logout     log out

const express = require("express");
const db = require("../config/db");
const { ADMIN_EMAIL } = require("../config/settings");
const { hashPassword, checkPassword } = require("../utils/password");
const { startSession, getSession, endSession } = require("../services/sessions");

const router = express.Router();

// POST /api/register  body: { name, email, password }  ->  { token, user }
router.post("/register", async (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 80);
  const email = String(req.body.email || "").trim().toLowerCase().slice(0, 190);
  const password = String(req.body.password || "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Enter your name and a valid email" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  try {
    const isAdmin = email === ADMIN_EMAIL;
    const [result] = await db.query("INSERT INTO users (name, email, password_hash, is_admin) VALUES (?, ?, ?, ?)", [
      name, email, hashPassword(password), isAdmin ? 1 : 0,
    ]);
    const user = { id: result.insertId, name, email, isAdmin };
    res.status(201).json({ token: startSession(user), user: { name, email, isAdmin } });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "That email already has an account" });
    console.error(err);
    res.status(500).json({ error: "Could not create the account" });
  }
});

// POST /api/login  body: { email, password }  ->  { token, user }
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  try {
    const [rows] = await db.query("SELECT id, name, email, password_hash, is_admin FROM users WHERE email = ?", [email]);
    // Same message for "no such email" and "wrong password", so nobody can find out which emails exist.
    if (!rows.length || !checkPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    const user = rows[0];
    user.isAdmin = !!user.is_admin || user.email === ADMIN_EMAIL;
    if (user.isAdmin && !user.is_admin) await db.query("UPDATE users SET is_admin = 1 WHERE id = ?", [user.id]);
    res.json({ token: startSession(user), user: { name: user.name, email: user.email, isAdmin: user.isAdmin } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not log in" });
  }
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
