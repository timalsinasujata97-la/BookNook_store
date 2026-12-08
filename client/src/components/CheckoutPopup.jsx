// components/CheckoutPopup.jsx
// The payment pop-up: choose credit card, debit card or KakaoPay, enter card details, see the receipt.
// IMPORTANT: it checks the card details for typing mistakes, but does NOT send them anywhere and does NOT charge the card.
// To take real payments you need a payment company (KakaoPay, or a gateway such as PortOne) with its own secure card fields.

import { useEffect, useRef, useState } from 'react';
import { EMPTY_CARD, checkCard, formatCardNumber, formatExpiry, onlyDigits } from '../utils/card';
import { plural, won } from '../utils/helpers';
import { Icon } from './Icons';
import { useCart } from '../context/CartContext';

// Each option has a logo file. Put the official logo pictures in client/public/payment/ with these names.
// While a file is missing, a plain icon is shown instead.
const PAY_METHODS = [
  { id: 'credit', name: 'Credit card', hint: 'Visa, Mastercard and other credit cards', logo: '/payment/credit-card.png', icon: 'card' },
  { id: 'debit', name: 'Debit card', hint: 'Pays straight from your bank account', logo: '/payment/debit-card.png', icon: 'card' },
  { id: 'kakao', name: 'KakaoPay', hint: 'Pay in the KakaoPay app', logo: '/payment/kakaopay.png', icon: 'chat' },
];

function PayLogo({ method }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="pay-logo">
      {failed ? (
        <Icon name={method.icon} size={26} className="pay-fallback" />
      ) : (
        <img src={method.logo} alt="" onError={() => setFailed(true)} />
      )}
    </span>
  );
}

export function CheckoutPopup() {
  const { cart, count, sum, clear, checkoutOpen: open, closeCheckout } = useCart();
  const [method, setMethod] = useState('credit');
  const [card, setCard] = useState(EMPTY_CARD);
  const [errors, setErrors] = useState({});
  // After paying, this holds the receipt: { order, method, total, last4 }.
  const [receipt, setReceipt] = useState(null);
  const popRef = useRef(null);

  // Each time the pop-up opens or closes: start fresh (card details are never kept) and move the focus inside.
  useEffect(() => {
    setReceipt(null);
    setMethod('credit');
    setCard(EMPTY_CARD);
    setErrors({});
    if (!open) return;
    (popRef.current?.querySelector('.pay-option input') || popRef.current?.querySelector('.pay-close'))?.focus();
  }, [open]);

  // Escape closes the pop-up.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') closeCheckout(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = PAY_METHODS.find((m) => m.id === method);
  const needsCard = method !== 'kakao';

  // Change one card field, and clear its error message.
  const setField = (field, value) => {
    setCard((c) => ({ ...c, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const pay = (e) => {
    e.preventDefault();
    if (needsCard) {
      const found = checkCard(card);
      setErrors(found);
      const firstBad = ['number', 'name', 'expiry', 'cvc'].find((f) => found[f]);
      if (firstBad) {
        popRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
        return;
      }
    }
    setReceipt({
      order: 'BN-' + Math.floor(100000 + Math.random() * 900000),
      method: chosen.name,
      total: sum,
      last4: needsCard ? onlyDigits(card.number).slice(-4) : '',
    });
    setCard(EMPTY_CARD); // the card details are thrown away
    clear(); // the books are paid for, so the cart is emptied
  };

  let body;
  if (receipt) {
    body = (
      <div className="pay-done">
        <span className="pay-done-mark"><Icon name="check" size={34} className="pay-fallback" /></span>
        <h3 id="payTitle">Thank you!</h3>
        <p>
          Your order <strong>{receipt.order}</strong> is paid: {won(receipt.total)} with {receipt.method}
          {receipt.last4 ? ` ending ${receipt.last4}` : ''}.
        </p>
        <button className="btn btn-ink" type="button" onClick={closeCheckout}>Keep browsing</button>
      </div>
    );
  } else if (cart.length === 0) {
    body = (
      <div className="pay-done">
        <h3 id="payTitle">Your cart is empty</h3>
        <p>Add a book from the shelves first.</p>
        <button className="btn btn-ink" type="button" onClick={closeCheckout}>Close</button>
      </div>
    );
  } else {
    // One text box of the card form: label, input and its error message.
    const field = (name, label, props) => (
      <label className="pay-field">
        <span>{label}</span>
        <input
          name={name}
          value={card[name]}
          onChange={(e) => setField(name, props.format ? props.format(e.target.value) : e.target.value)}
          aria-invalid={errors[name] ? 'true' : undefined}
          aria-describedby={errors[name] ? `err-${name}` : undefined}
          {...props.attrs}
        />
        {errors[name] && <em className="pay-error" id={`err-${name}`}>{errors[name]}</em>}
      </label>
    );

    body = (
      <form onSubmit={pay} noValidate>
        <h3 id="payTitle">How would you like to pay?</h3>

        <ul className="pay-items">
          {cart.map((i) => (
            <li key={i.key}><span>{i.title} × {i.qty}</span><span>{won(i.price * i.qty)}</span></li>
          ))}
        </ul>

        <fieldset className="pay-methods">
          <legend className="sr-only">Payment method</legend>
          {PAY_METHODS.map((m) => (
            <label key={m.id} className={`pay-option${method === m.id ? ' is-selected' : ''}`}>
              <input type="radio" name="payment" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
              <PayLogo method={m} />
              <span className="pay-text"><strong>{m.name}</strong><span>{m.hint}</span></span>
              <span className="pay-check" aria-hidden="true"></span>
            </label>
          ))}
        </fieldset>

        {/* Card details: only for credit and debit cards */}
        {needsCard && (
          <div className="pay-card">
            {field('number', 'Card number', {
              format: formatCardNumber,
              attrs: { inputMode: 'numeric', autoComplete: 'cc-number', placeholder: '1234 5678 9012 3456', maxLength: 23 },
            })}
            {field('name', 'Name on card', {
              attrs: { autoComplete: 'cc-name', placeholder: 'As written on the card' },
            })}
            <div className="pay-card-row">
              {field('expiry', 'Expiry date', {
                format: formatExpiry,
                attrs: { inputMode: 'numeric', autoComplete: 'cc-exp', placeholder: 'MM/YY', maxLength: 5 },
              })}
              {field('cvc', 'CVC', {
                format: (v) => onlyDigits(v).slice(0, 4),
                attrs: { type: 'password', inputMode: 'numeric', autoComplete: 'cc-csc', placeholder: '3 digits', maxLength: 4 },
              })}
            </div>
            <p className="pay-secure">Your card details are not saved on this site.</p>
          </div>
        )}

        <div className="pay-total"><span>Total ({plural(count)})</span><strong>{won(sum)}</strong></div>
        <button className="btn btn-ink pay-submit" type="submit">Pay {won(sum)} with {chosen.name}</button>
      </form>
    );
  }

  return (
    <>
      <div className="pay-overlay" hidden={!open} onClick={closeCheckout}></div>
      <div className={`pay-pop${open ? ' open' : ''}`} ref={popRef} role="dialog" aria-modal="true" aria-labelledby="payTitle" aria-hidden={!open}>
        <button className="pay-close" type="button" aria-label="Close" onClick={closeCheckout}>×</button>
        {body}
      </div>
    </>
  );
}
