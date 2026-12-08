// components/SearchBox.jsx
// The search box with suggestions from our shop and from the web (Open Library).

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { API, coverUrl, hideBroken, won } from '../utils/helpers';

// Wrap the part of the text that matches what was typed in <mark>, so it shows in pink.
function Highlight({ text, q }) {
  const at = text.toLowerCase().indexOf(q);
  if (!q || at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

export const SearchBox = forwardRef(function SearchBox({ value, onChange, books, category, onPickShop, onPickWeb }, ref) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  // State of the web search: the status (idle, loading, done or error) and the results.
  const [ext, setExt] = useState({ status: 'idle', items: [] });
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const q = value.trim().toLowerCase();

  // The shop's own books that match the typed text (at most 4).
  const mine = books
    .filter(
      (b) =>
        (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) &&
        (category === 'all' || b.category === category)
    )
    .slice(0, 4);

  // Every selectable row, in order: the shop books, then the web books.
  const options = q ? [...mine.map((b) => ({ b, web: false })), ...ext.items.map((b) => ({ b, web: true }))] : [];

  // Let the parent ask whether the list is open and close it (used by the Escape key).
  useImperativeHandle(ref, () => ({
    isOpen: () => open && q !== '',
    close: () => { setOpen(false); setIndex(-1); },
  }));

  // Search the web a moment (350 ms) after the person stops typing.
  useEffect(() => {
    setIndex(-1);
    if (q.length < 2) {
      setExt({ status: 'idle', items: [] });
      return;
    }
    setExt({ status: 'loading', items: [] });

    // AbortController cancels the request if the person keeps typing, so old answers never show.
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`${API}/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => {
          if (!r.ok) throw new Error('search failed');
          return r.json();
        })
        .then((list) => {
          // Leave out web results whose title is already in our shop.
          const shopTitles = new Set(books.map((b) => b.title.toLowerCase()));
          const items = list
            .filter((b) => !shopTitles.has(b.title.toLowerCase()))
            .slice(0, 6)
            .map((b) => ({ ...b, category: 'More books' }));
          setExt({ status: 'done', items });
        })
        .catch((err) => {
          if (err.name !== 'AbortError') setExt({ status: 'error', items: [] });
        });
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clicking anywhere outside the search box closes the list.
  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // Keep the highlighted row in view.
  useEffect(() => {
    if (index >= 0) listRef.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  const visible = open && q !== '';

  // What happens when a suggestion is chosen with the mouse or the Enter key.
  const pick = ({ b, web }) => {
    setOpen(false);
    setIndex(-1);
    if (web) onPickWeb(b); // a book from the web: show its price and buying options
    else onPickShop(b); // a shop book: show it in the grid
  };

  // Keyboard control of the list: the arrow keys move and Enter picks.
  const onKeyDown = (e) => {
    if (!visible || options.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' && index >= 0) {
      e.preventDefault();
      pick(options[index]);
    }
  };

  // One row of the list. n is its position among the selectable rows.
  const row = (o, n) => (
    <li
      key={(o.web ? 'w' : 's') + (o.b.key || o.b.title)}
      role="option"
      id={`sg${n}`}
      aria-selected={n === index}
      className={n === index ? 'active' : undefined}
      // mousedown so the pick happens before the search box loses focus
      onMouseDown={(e) => { e.preventDefault(); pick(o); }}
    >
      {o.b.cover ? (
        <img src={coverUrl(o.b.cover)} alt="" onError={hideBroken} />
      ) : (
        <span className="suggest-ph" aria-hidden="true">No cover</span>
      )}
      <span className="suggest-text">
        <strong><Highlight text={o.b.title} q={q} /></strong>
        <span>by <Highlight text={o.b.author} q={q} />{o.b.year ? ` · ${o.b.year}` : ''}</span>
      </span>
      <span className="suggest-price">{won(o.b.price)}</span>
    </li>
  );

  return (
    <div className="search-wrap" ref={wrapRef}>
      <input
        type="search"
        placeholder="Search books or authors"
        aria-label="Search books or authors"
        autoComplete="off"
        aria-controls="suggest"
        aria-autocomplete="list"
        aria-activedescendant={visible && index >= 0 ? `sg${index}` : undefined}
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />

      <ul className="suggest" id="suggest" role="listbox" hidden={!visible} ref={listRef}>
        {mine.length > 0 && (
          <>
            <li className="suggest-head" role="presentation">In our shop</li>
            {mine.map((b, i) => row({ b, web: false }, i))}
          </>
        )}

        {q.length >= 2 ? (
          <>
            <li className="suggest-head" role="presentation">More books</li>
            {ext.status === 'loading' && <li className="suggest-note" role="presentation">Searching more books…</li>}
            {ext.status === 'error' && <li className="suggest-note" role="presentation">Could not search more books right now.</li>}
            {ext.status === 'done' && ext.items.length === 0 && <li className="suggest-note" role="presentation">No other books found.</li>}
            {ext.status === 'done' && ext.items.map((b, i) => row({ b, web: true }, mine.length + i))}
          </>
        ) : (
          mine.length === 0 && <li className="suggest-note" role="presentation">Keep typing to search more books.</li>
        )}
      </ul>
    </div>
  );
});
