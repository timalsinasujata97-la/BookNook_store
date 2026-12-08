// context/CartContext.jsx
// The shopping cart (saved in the browser), the open/close state of the cart panel and payment pop-up, and the toast message.
// Wrap the app in <CartProvider>, then call useCart() in any component to read or change the cart.

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { STORAGE_KEY, bookKey, plural } from '../utils/helpers';

const CartContext = createContext(null);

// Read the saved cart from the browser. If nothing is saved, or it cannot be read, start empty.
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // older saved carts have no key; the title was the key
    return Array.isArray(saved) ? saved.map((i) => ({ ...i, key: i.key || i.title })) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  // The payment pop-up (opened by 'Buy now' and by the Checkout buttons).
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState({ text: '', show: false });
  const toastTimer = useRef();
  // What had focus before the cart opened, so we can give it back.
  const lastFocus = useRef(null);

  // Save the cart every time it changes, so it is still there after a refresh.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* storage can be blocked; the cart still works until the page closes */
    }
  }, [cart]);

  // Stop the page behind from scrolling while the cart is open.
  useEffect(() => {
    document.body.style.overflow = cartOpen || checkoutOpen ? 'hidden' : '';
  }, [cartOpen, checkoutOpen]);

  const count = cart.reduce((n, i) => n + i.qty, 0);
  const sum = cart.reduce((s, i) => s + i.price * i.qty, 0);

  // Show a message for about 2.6 seconds.
  const showToast = (text) => {
    setToast({ text, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2600);
  };
  const hideToast = () => setToast((t) => ({ ...t, show: false }));

  // Put a book in the cart. If it is already there, add to its quantity. announce=false skips the message (used by 'Buy now').
  const add = (book, amount = 1, announce = true) => {
    const key = bookKey(book);
    setCart((c) =>
      c.some((i) => i.key === key)
        ? c.map((i) => (i.key === key ? { ...i, qty: i.qty + amount } : i))
        : [...c, { key, title: book.title, author: book.author, price: book.price, cover: book.cover, qty: amount }]
    );
    if (announce) showToast(`Added “${book.title}” to your cart (${plural(count + amount)})`);
  };

  // Change a cart item's quantity by +1 or -1. At zero the item is removed.
  const change = (key, step) =>
    setCart((c) => c.map((i) => (i.key === key ? { ...i, qty: i.qty + step } : i)).filter((i) => i.qty > 0));
  const remove = (key) => setCart((c) => c.filter((i) => i.key !== key));
  const clear = () => setCart([]);

  const openCart = () => {
    lastFocus.current = document.activeElement;
    hideToast();
    setCartOpen(true);
  };
  const closeCart = () => {
    setCartOpen(false);
    lastFocus.current?.focus?.();
  };

  // Open the payment pop-up. The cart panel closes first, so only one thing is open at a time.
  const openCheckout = () => {
    hideToast();
    setCartOpen(false);
    setCheckoutOpen(true);
  };
  const closeCheckout = () => setCheckoutOpen(false);

  const value = {
    cart, count, sum, add, change, remove, clear,
    cartOpen, openCart, closeCart,
    checkoutOpen, openCheckout, closeCheckout,
    toast, hideToast,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Use this inside any component to get the cart.
export function useCart() {
  return useContext(CartContext);
}
