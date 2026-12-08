// components/CartDrawer.jsx
// The cart panel that slides in from the right.

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { coverUrl, hideBroken, won } from '../utils/helpers';
import { useCart } from '../context/CartContext';

export function CartDrawer() {
  const { cart, sum, cartOpen: open, closeCart: onClose, change: onChange, remove: onRemove, clear: onClear, openCheckout } = useCart();
  const closeRef = useRef(null);

  // Move the keyboard focus to the × button when the panel opens.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  return (
    <>
      {/* Dark layer behind the panel. Clicking it closes the panel */}
      <div className="cart-overlay" hidden={!open} onClick={onClose}></div>
      <aside className={`cart-drawer${open ? ' open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="cartTitle" aria-hidden={!open}>
        <div className="cart-head">
          <h2 id="cartTitle">Your cart</h2>
          <button className="cart-close" type="button" aria-label="Close cart" ref={closeRef} onClick={onClose}>×</button>
        </div>

        <div className="cart-body">
          {cart.length === 0 ? (
            <p className="cart-empty">Your cart is empty. Add a book from the shelves and it will show up here.</p>
          ) : (
            <ul className="cart-list">
              {cart.map((item) => (
                <li className="cart-item" key={item.key}>
                  <img src={coverUrl(item.cover)} alt="" onError={hideBroken} />
                  <div className="cart-item-info">
                    <h3>{item.title}</h3>
                    <div className="author">{item.author}</div>
                    <div className="cart-item-price">{won(item.price * item.qty)}</div>
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty">
                      <button type="button" aria-label={`One less ${item.title}`} onClick={() => onChange(item.key, -1)}>−</button>
                      <span aria-live="polite">{item.qty}</span>
                      <button type="button" aria-label={`One more ${item.title}`} onClick={() => onChange(item.key, 1)}>+</button>
                    </div>
                    <button className="cart-remove" type="button" aria-label={`Remove ${item.title} from cart`} onClick={() => onRemove(item.key)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Total price and the Clear cart button. Hidden while the cart is empty */}
        <div className="cart-foot" hidden={cart.length === 0}>
          <div className="cart-total"><span>Total</span><strong>{won(sum)}</strong></div>
          <button className="btn btn-butter" type="button" onClick={openCheckout}>Checkout</button>
          <Link className="btn btn-ink" to="/cart" onClick={onClose}>View full cart</Link>
          <button className="btn btn-ink" type="button" onClick={onClear}>Clear cart</button>
        </div>
      </aside>
    </>
  );
}
