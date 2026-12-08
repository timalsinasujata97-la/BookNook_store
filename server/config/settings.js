// config/settings.js
// Settings you may want to change.

// The admin is the customer with this email. Register with this email first and that account becomes the admin.
// Change it to your own email, or start the server with ADMIN_EMAIL=you@example.com
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "limbumahima854@gmail.com").toLowerCase();

// How long a login lasts: 8 hours.
const SESSION_MS = 8 * 60 * 60 * 1000;

// The port the server listens on. The React page uses http://localhost:5000.
const PORT = 5000;

module.exports = { ADMIN_EMAIL, SESSION_MS, PORT };
