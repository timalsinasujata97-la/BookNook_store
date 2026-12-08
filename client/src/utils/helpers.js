// utils/helpers.js
// Small helpers shared by many files: the server address, money format, cover address.

// Address of our Node server. It supplies the books and the cover pictures.
export const API = 'http://localhost:5000';

// Name under which the cart is saved in the browser (localStorage).
export const STORAGE_KEY = 'booknook-cart';

// A tiny transparent picture, used when a book has no cover.
const NO_COVER = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

// Show a number as Korean won, for example 14500 becomes ₩14,500.
export const won = (n) => '₩' + Number(n).toLocaleString('ko-KR');

// Turn a cover value into a picture address. Our own covers start with /book-photos, so the server address is added. Web covers already have a full address.
export function coverUrl(cover) {
  if (!cover) return NO_COVER;
  return /^(https?:|data:)/.test(cover) ? cover : API + cover;
}

// Every book has a key. Shop books use their title; books from the web use their Open Library key.
export const bookKey = (b) => b.key || b.title;

// Gives '1 item' or '2 items'.
export const plural = (n) => `${n} item${n === 1 ? '' : 's'}`;

// Hide a picture that fails to load, instead of showing a broken-image icon.
export const hideBroken = (e) => {
  e.currentTarget.style.visibility = 'hidden';
};
