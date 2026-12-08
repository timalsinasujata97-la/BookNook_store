// utils/card.js
// Card-form helpers: formatting the number and expiry, the Luhn check and the validation.

export const onlyDigits = (v) => v.replace(/\D/g, '');

// 4242424242424242 becomes 4242 4242 4242 4242
export const formatCardNumber = (v) => onlyDigits(v).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();

// 1228 becomes 12/28
export const formatExpiry = (v) => {
  const d = onlyDigits(v).slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
};

// The Luhn check: every real card number passes it, and most typing mistakes fail it.
function luhnOk(num) {
  let sum = 0;
  let double = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export const EMPTY_CARD = { number: '', name: '', expiry: '', cvc: '' };

// Returns an object with one message for each wrong field. An empty object means everything looks right.
export function checkCard(card) {
  const errors = {};
  const digits = onlyDigits(card.number);
  if (digits.length < 13 || digits.length > 19 || !luhnOk(digits)) errors.number = 'Enter a valid card number';
  if (card.name.trim().length < 2) errors.name = 'Enter the name on the card';

  const m = /^(\d\d)\/(\d\d)$/.exec(card.expiry);
  const now = new Date();
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) errors.expiry = 'Use the form MM/YY';
  else if (Number(m[2]) * 12 + Number(m[1]) < (now.getFullYear() % 100) * 12 + now.getMonth() + 1) errors.expiry = 'This card has expired';

  if (!/^\d{3,4}$/.test(card.cvc)) errors.cvc = '3 or 4 digits';
  return errors;
}
