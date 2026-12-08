// Book Nook server: the starting point.
// It does these jobs (each one lives in its own file):
//   1. books from MySQL, add/remove for the admin   routes/books.js    (/api/books)
//   2. register, login, who am I, logout            routes/auth.js     (/api/register, /api/login, /api/me, /api/logout)
//   3. search other books on the web                routes/search.js   (/api/search?q=...)
//   4. the cover pictures                           (/book-photos/...)
//
// Folders:  config/ (database, settings)   routes/ (the API addresses)   middleware/ (admin check)
//           services/ (login sessions)     utils/ (password hashing)

// Tools we installed with npm:
const express = require("express");        // the web server framework
const cors = require("cors");              // lets the page (port 5173) talk to this server (port 5000)
const path = require("path");              // builds file paths that work on every computer

const { PORT } = require("./config/settings");
require("./config/db");                    // connects to MySQL and makes sure the users table exists

const app = express();

// Allow requests from the Vite page. Without this the browser blocks them.
app.use(cors());
app.use(express.json()); // lets the server read JSON sent by the pages

// Serve the cover pictures.
// A request for /book-photos/Fiction/clean-code.jpg returns the file
// Book_Photos/Fiction/clean-code.jpg that sits next to this server.js.
app.use("/book-photos", express.static(path.join(__dirname, "Book_Photos")));

// The API addresses.
app.use("/api/books", require("./routes/books"));
app.use("/api/search", require("./routes/search"));
app.use("/api", require("./routes/auth"));

// Start listening.
app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
