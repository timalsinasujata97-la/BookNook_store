// components/BuyPopup.jsx
// The buying options pop-up: quantity, total, Add to cart and Buy now.

import { useEffect, useRef } from 'react';
import { coverUrl, won } from '../utils/helpers';
import { CartIcon } from './Icons';

export function BuyPopup({ open, book, qty, setQty, onClose, onAdd, onBuyNow }) {
  const addRef = useRef(null);

  // Move the keyboard focus to 'Add to cart' when the pop-up opens.
  useEffect(() => {
    if (open) addRef.current?.focus();
  }, [open]);

  return (
    <>
      {/* Dark layer behind the pop-up. Clicking it closes the pop-up */}
      <div className="buy-overlay" hidden={!open} onClick={onClose}></div>
      <div className={`buy-pop${open ? ' open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="buyTitle" aria-hidden={!open}>
        <button className="buy-close" type="button" aria-label="Close" onClick={onClose}>×</button>
        <div className="buy-cover"><img src={book ? coverUrl(book.cover) : undefined} alt={book ? `Cover of ${book.title}` : ''} /></div>
        <div className="buy-info">
          <span className="book-category">{book?.category}</span>
          <h3 id="buyTitle">{book?.title}</h3>
          <div className="author">{book?.author}</div>
          <div className="buy-unit">{book ? `${won(book.price)} each` : ''}</div>
          <div className="buy-row">
            <div className="qty">
              <button type="button" aria-label="One less" onClick={() => setQty((n) => Math.max(1, n - 1))}>−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" aria-label="One more" onClick={() => setQty((n) => Math.min(99, n + 1))}>+</button>
            </div>
            <div className="buy-total"><span>Total</span><strong>{book ? won(book.price * qty) : ''}</strong></div>
          </div>
          <div className="buy-actions">
            <button className="btn btn-ink buy-add" type="button" ref={addRef} onClick={onAdd}>
              <CartIcon />Add to cart
            </button>
            <button className="btn btn-butter buy-now" type="button" onClick={onBuyNow}>Buy now</button>
          </div>
        </div>
      </div>
    </>
  );
}
