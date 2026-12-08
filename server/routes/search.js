// routes/search.js
// Search other books on the web (Open Library, no API key needed).
//   GET /api/search?q=dune

const express = require("express");

const router = express.Router();

// Open Library has no prices, so the shop sets one with this rule:
// a fixed price between 12,000 and 28,000 won, the same every time for the same book.
function priceFor(key) {
  // Turn the book's key into a number (a "hash"), always the same number for the same key.
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  // 17 possible steps of 1,000 won: 12,000, 13,000 ... 28,000.
  return 12000 + (hash % 17) * 1000;
}

// Remember recent searches, so the same search does not ask Open Library again.
const cache = new Map(); // search text -> { time, list }
const CACHE_MS = 5 * 60 * 1000; // keep each answer for 5 minutes

// GET /api/search?q=dune: books from Open Library, each with a cover and a price.
router.get("/", async (req, res) => {
  // The typed text: trimmed and limited to 80 characters.
  const q = String(req.query.q || "").trim().slice(0, 80);
  if (q.length < 2) return res.json([]); // too short to search

  // If we searched the same text in the last 5 minutes, send the saved answer.
  const hit = cache.get(q.toLowerCase());
  if (hit && Date.now() - hit.time < CACHE_MS) return res.json(hit.list);

  try {
    // Build the Open Library address. "fields" asks only for what we need,
    // and encodeURIComponent makes the typed text safe to put in an address.
    const url =
      "https://openlibrary.org/search.json?limit=15" +
      "&fields=key,title,author_name,cover_i,first_publish_year" +
      "&q=" + encodeURIComponent(q);

    // Ask Open Library. Give up after 8 seconds so the page is not left waiting.
    const response = await fetch(url, {
      headers: { "User-Agent": "BookNook/1.0 (student bookstore project)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Open Library answered " + response.status);

    const data = await response.json();
    const list = (data.docs || [])
      // Keep only results that have a title and at least one author.
      .filter((d) => d.title && d.author_name && d.author_name.length)
      // Reshape each result into the same form our page uses for shop books.
      .map((d) => ({
        key: "ol:" + d.key,                       // unique id; "ol:" means Open Library
        title: d.title,
        author: d.author_name[0],                 // the first listed author
        year: d.first_publish_year || null,
        // Open Library cover pictures are addressed by a number (cover_i). Some books have none.
        cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
        price: priceFor(d.key),
      }));

    cache.set(q.toLowerCase(), { time: Date.now(), list });
    res.json(list);
  } catch (err) {
    // Open Library is down, too slow, or the internet is off.
    console.error("Search error:", err.message);
    res.status(502).json({ error: "Could not search other books" });
  }
});

module.exports = router;
