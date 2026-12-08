// components/Toast.jsx
// The small message at the bottom of the screen (for example "Added to your cart").

import { useCart } from '../context/CartContext';

export function Toast() {
  const { toast } = useCart();
  return (
    <div className={`toast${toast.show ? ' show' : ''}`} role="status" aria-live="polite">
      {toast.text}
    </div>
  );
}
