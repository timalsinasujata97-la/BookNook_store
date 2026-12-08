// routes/books.js
// The shop's books. Everyone can read them; only the admin can add or remove.
//   GET    /api/books       every book
//   POST   /api/books       add a book      (admin only)
//   DELETE /api/books/:id   remove a book   (admin only)

const express = require("express");
const db = require("../config/db");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

// GET /api/books: every row of the books table, in id order.
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM books ORDER BY id");
    res.json(rows);
  } catch (err) {
    // Usually XAMPP's MySQL is not started, or the database name is wrong.
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/books  body: { title, author, price, category, cover }  ->  the new book
router.post("/", requireAdmin, async (req, res) => {
  const title = String(req.body.title || "").trim();
  const author = String(req.body.author || "").trim();
  const category = String(req.body.category || "").trim();
  const cover = String(req.body.cover || "").trim() || null;
  const price = Number(req.body.price);
  if (!title || !author || !category) return res.status(400).json({ error: "Title, author and category are required" });
  if (!Number.isInteger(price) || price <= 0) return res.status(400).json({ error: "Price must be a whole number above 0" });
  try {
    const [result] = await db.query(
      "INSERT INTO books (title, author, price, category, cover) VALUES (?, ?, ?, ?, ?)",
      [title, author, price, category, cover]
    );
    res.status(201).json({ id: result.insertId, title, author, price, category, cover });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not add the book" });
  }
});

// DELETE /api/books/:id  removes one book
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM books WHERE id = ?", [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ error: "Book not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not remove the book" });
  }
});

module.exports = router;
