// components/Books.jsx
// The books section: search box, category menu and the grid of book cards.

import { BookCard } from './BookCard';
import { SearchBox } from './SearchBox';

export function Books({
  books, loadError, search, setSearch, category, setCategory,
  searchRef, picked, cardRefs, onBuy, onAdd, onBuyNow, onPickShop,
}) {
  // Keep only books whose title or author contains the typed text and that are in the chosen category.
  const q = search.toLowerCase();
  const filtered = books.filter(
    (b) =>
      (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) &&
      (category === 'all' || b.category === category)
  );

  let content;
  if (loadError) {
    content = <p className="empty">Could not load the books. Check that the server is running on port 5000.</p>;
  } else if (filtered.length === 0 && books.length > 0) {
    content = (
      <p className="empty">
        {q
          ? 'Not on our shelves yet. Check “More books” under the search box to see its price and buy it.'
          : 'No books to show. Choose All categories.'}
      </p>
    );
  } else {
    content = filtered.map((b) => (
      <BookCard
        key={b.title}
        book={b}
        picked={picked === b.title}
        cardRef={(el) => { cardRefs.current[b.title] = el; }}
        onBuy={onBuy}
        onAdd={onAdd}
        onBuyNow={onBuyNow}
      />
    ));
  }

  return (
    <section className="books-section" id="books">
      <div className="section-head">
        <h2>Our favorites</h2>
        <div className="tools">
          <SearchBox
            ref={searchRef}
            value={search}
            onChange={setSearch}
            books={books}
            category={category}
            onPickShop={onPickShop}
            onPickWeb={onBuy}
          />
          <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {/* The list comes from the books themselves, so a category added by the admin shows up here too */}
            {[...new Set(books.map((b) => b.category))].filter(Boolean).sort().map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="book-grid">{content}</div>
    </section>
  );
}
