// components/Hero.jsx
// The big headline and the drawer of index cards (one coloured tab per book).

import { Books } from './Books';
import { Visit } from './Visit';

// background, text colour for each spine
const SPINE_COLORS = [
  ['#b23a2e', '#fbf6e6'],
  ['#c9a24a', '#2a1c15'],
  ['#5f8f7d', '#fbf6e6'],
  ['#5a7fa0', '#fbf6e6'],
  ['#d08a3a', '#2a1c15'],
];

export function Hero({ books, onPickSpine }) {
  return (
    <section className="hero" id="home">
      <div className="hero-inner">
        <h1>
          <span className="line-a">Small shop.</span>
          <span className="line-b">Long shelves.</span>
        </h1>

        <div className="hero-stage">
          <div className="hero-copy">
            <p className="lede">
              Books, quiet moments, and a cup of something warm.
              Open every day, 10:00–22:00.
            </p>
            <div className="hero-actions">
              <a className="btn btn-butter" href="#books">Browse the shelves</a>
              <a className="btn btn-line" href="#visit">Visit the shop</a>
            </div>
            <p className="shelf-hint">Pick a spine to jump to that book.</p>
          </div>

          {/* One spine for every book in the database */}
          <div className="spines">
            {books.map((b, i) => {
              const [bg, fg] = SPINE_COLORS[i % SPINE_COLORS.length];
              // A longer title makes a taller spine (between 220 and 340 px).
              const height = Math.min(340, Math.max(220, 60 + b.title.length * 11));
              // A slightly different width for each spine.
              const width = 54 + ((i * 7) % 5) * 5;
              return (
                <button
                  key={b.title}
                  className="spine"
                  type="button"
                  aria-label={`Jump to ${b.title}`}
                  onClick={() => onPickSpine(b.title)}
                  style={{ '--i': i, '--w': `${width}px`, '--h': `${height}px`, '--bg': bg, '--fg': fg }}
                >
                  <span>{b.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* The yellow shelf under the spines */}
      <div className="shelf-board">
        <span className="drawer-label">Book Nook · A–Z</span>
        <span className="drawer-pull" aria-hidden="true"></span>
      </div>
    </section>
  );
}
