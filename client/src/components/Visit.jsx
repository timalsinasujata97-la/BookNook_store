// components/Visit.jsx
// The Visit section: address and opening hours on a due-date slip.

export function Visit() {
  return (
    <section className="visit" id="visit">
      <div className="visit-inner">
        <div className="visit-copy">
          <h2>Stay a while. Leave with a story.</h2>
          <p>Browse the shelves, find a quiet corner, and let the pages take you somewhere.</p>
        </div>

        {/* Shop details, styled like a library due-date slip */}
        <div className="slip">
          <h3>Book Nook</h3>
          <dl>
            <div><dt>Address</dt><dd>Gwangju, South Korea</dd></div>
            <div><dt>Hours</dt><dd>Every day, 10:00–22:00</dd></div>
            <div><dt>Phone</dt><dd>062-123-4567</dd></div>
          </dl>
          <a className="btn btn-ink" href="https://map.naver.com/" target="_blank" rel="noopener">Find us on the map</a>
        </div>
      </div>
    </section>
  );
}
