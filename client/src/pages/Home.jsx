// pages/Home.jsx
// PAGE "/": the Home page. Puts every section together and loads the books from the server.

import { useEffect, useRef, useState } from 'react';
import { API } from '../utils/helpers';
import { Books } from '../components/Books';
import { BuyPopup } from '../components/BuyPopup';
import { Hero } from '../components/Hero';
import { Quote } from '../components/Quote';
import { Story } from '../components/Story';
import { Visit } from '../components/Visit';
import { useCart } from '../context/CartContext';

export function Home() {
  const { add, openCheckout, cartOpen, closeCart, hideToast } = useCart();

  // Books from the database, and whether loading them failed.
  const [books, setBooks] = useState([]);
  const [loadError, setLoadError] = useState(false);

  // Search text and category filter.
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  // The buy pop-up: which book, how many, and whether it is open.
  const [buyBook, setBuyBook] = useState(null);
  const [buyQty, setBuyQty] = useState(1);
  const [buyOpen, setBuyOpen] = useState(false);

  // The card that bounces after a spine or a suggestion is picked.
  const [picked, setPicked] = useState(null);
  const cardRefs = useRef({});
  const searchRef = useRef(null);
  // What had focus before the pop-up opened, so we can give it back.
  const lastFocus = useRef(null);

  // Load the books from the server (which reads MySQL) once, when the page opens.
  useEffect(() => {
    fetch(`${API}/api/books`)
      .then((r) => r.json())
      .then(setBooks)
      .catch(() => setLoadError(true));
  }, []);

  // Stop the page behind from scrolling while the pop-up is open (the cart does the same for itself).
  useEffect(() => {
    if (buyOpen) document.body.style.overflow = 'hidden';
    else if (!cartOpen) document.body.style.overflow = '';
  }, [buyOpen, cartOpen]);

  // After a book is picked: scroll to its card, make it bounce, then stop after 1.4 seconds.
  useEffect(() => {
    if (!picked) return;
    cardRefs.current[picked]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = setTimeout(() => setPicked(null), 1400);
    return () => clearTimeout(t);
  }, [picked]);

  /* ---------- buy pop-up ---------- */

  const openBuy = (book) => {
    lastFocus.current = document.activeElement;
    setBuyBook(book);
    setBuyQty(1);
    hideToast();
    setBuyOpen(true);
  };
  const closeBuy = (restoreFocus = true) => {
    setBuyOpen(false);
    if (restoreFocus) lastFocus.current?.focus?.();
  };
  // 'Add to cart' in the pop-up: close it, then add the chosen quantity.
  const buyAdd = () => {
    closeBuy();
    add(buyBook, buyQty);
  };
  // 'Buy now': add the book without a message and ask how the customer wants to pay.
  const buyNow = () => {
    closeBuy(false);
    add(buyBook, buyQty, false);
    openCheckout();
  };

  /* ---------- picking a book ---------- */

  // A spine on the hero shelf: clear the filters so the book is on the page, then jump to it.
  const pickSpine = (title) => {
    setSearch('');
    setCategory('all');
    setPicked(title);
  };
  // A shop book chosen in the suggestion list: search for its title and jump to it.
  const pickShop = (book) => {
    setSearch(book.title);
    setPicked(book.title);
  };

  // Escape closes the top-most thing: first the suggestion list, then the buy pop-up, then the cart.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (searchRef.current?.isOpen()) searchRef.current.close();
      else if (buyOpen) closeBuy();
      else if (cartOpen) closeCart();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  return (
    <main>
      <Hero books={books} onPickSpine={pickSpine} />
      <Story />
      <Books
        books={books}
        loadError={loadError}
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
        searchRef={searchRef}
        picked={picked}
        cardRefs={cardRefs}
        onBuy={openBuy}
        onAdd={(book) => add(book, 1)}
        onBuyNow={(book) => { add(book, 1, false); openCheckout(); }}
        onPickShop={pickShop}
      />
      <Quote />
      <Visit />

      <BuyPopup open={buyOpen} book={buyBook} qty={buyQty} setQty={setBuyQty} onClose={() => closeBuy()} onAdd={buyAdd} onBuyNow={buyNow} />
    </main>
  );
}
