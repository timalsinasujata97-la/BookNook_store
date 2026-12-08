// middleware/requireAdmin.js
// Lets the request through only if it carries the token of a logged-in ADMIN customer.

const { getSession } = require("../services/sessions");

function requireAdmin(req, res, next) {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: "Please log in again" });
  if (!s.isAdmin) return res.status(403).json({ error: "Admins only" });
  next();
}

module.exports = requireAdmin;
