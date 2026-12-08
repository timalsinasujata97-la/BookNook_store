// pages/CartPage.jsx
// PAGE "/cart": the full-size cart.

import { Link } from 'react-router-dom';
import { coverUrl, hideBroken, won } from '../utils/helpers';
import { PageShell } from '../components/PageShell';
import { useCart } from '../context/CartContext';

// The Cart page: the same cart as the side panel, but full size.
export function CartPage() {
  const { cart, sum, change, remove, clear, openCheckout } = useCart();
  return (
    <PageShell title="Your cart">
      {cart.length === 0 ? (
        <p className="page-note">Your cart is empty. <Link to="/">Go back to the shelves</Link> and add a book.</p>
      ) : (
        <>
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
                    <button type="button" aria-label={`One less ${item.title}`} onClick={() => change(item.key, -1)}>−</button>
                    <span aria-live="polite">{item.qty}</span>
                    <button type="button" aria-label={`One more ${item.title}`} onClick={() => change(item.key, 1)}>+</button>
                  </div>
                  <button className="cart-remove" type="button" onClick={() => remove(item.key)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="cart-total"><span>Total</span><strong>{won(sum)}</strong></div>
          <div className="page-actions">
            <button className="btn btn-ink" type="button" onClick={clear}>Clear cart</button>
            <button className="btn btn-butter" type="button" onClick={openCheckout}>Checkout</button>
          </div>
        </>
      )}
    </PageShell>
  );
}
