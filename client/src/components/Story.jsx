// components/Story.jsx
// Our story section: a photo and a short text.

// Our story: a photo and a short text.
export function Story() {
  return (
    <section className="story" id="about">
      <div className="story-inner">
        <figure className="story-photo">
          {/* The photo lives in client/public, so its address starts with / */}
          <img src="/bookstore-hero.png" alt="Warmly lit independent bookstore at night" />
          <span className="photo-sticker">Open<br />daily<br />10–22</span>
        </figure>

        <div className="story-copy">
          <h2>A reading room that happens to sell books.</h2>
          <p>
            Book Nook is a cozy independent bookshop filled with stories to take home.
            Take your time. There's always another world waiting on a shelf.
          </p>
          <ul>
            <li>Fiction, poetry, self-help, technology and romance on the shelves.</li>
            <li>Open every day, 10:00–22:00.</li>
            <li>Search by title or author, then add what you like to your cart.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
