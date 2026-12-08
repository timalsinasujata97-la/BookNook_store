// services/sessions.js
// Logged-in customers are kept in memory: token -> { id, name, email, isAdmin, until }
// (If the server restarts, everyone has to log in again.)

const crypto = require("crypto");
const { SESSION_MS } = require("../config/settings");

const userSessions = new Map();

// Create a random token for this user, remember it, and return it.
function startSession(user) {
  const token = crypto.randomBytes(24).toString("hex");
  userSessions.set(token, { id: user.id, name: user.name, email: user.email, isAdmin: !!user.isAdmin, until: Date.now() + SESSION_MS });
  return token;
}

// The token comes in the header   Authorization: Bearer <token>
function readToken(req) {
  return (req.headers.authorization || "").replace("Bearer ", "");
}

// Find the session of this request. Returns null if there is none or it has expired.
function getSession(req) {
  const token = readToken(req);
  const s = userSessions.get(token);
  if (!s || s.until < Date.now()) {
    userSessions.delete(token);
    return null;
  }
  return s;
}

// Forget the token of this request (log out).
function endSession(req) {
  userSessions.delete(readToken(req));
}

module.exports = { startSession, getSession, endSession };
