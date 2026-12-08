// services/emailCodes.js
// The 6-digit verification codes that are sent by email.
// A code is kept in memory (never in the database), only as a hash, and:
//   - works once,
//   - expires after 10 minutes,
//   - allows 5 wrong tries,
//   - can be sent again only every 30 seconds.
// If the server restarts, waiting codes are lost and the person just asks for a new one.

const crypto = require("crypto");

const CODE_MS = 10 * 60 * 1000;   // a code lives 10 minutes
const RESEND_MS = 30 * 1000;      // wait 30 seconds before sending another
const MAX_TRIES = 5;              // wrong tries allowed per code

// key "login:someone@mail.com" or "register:someone@mail.com" -> { hash, expires, tries, sentAt, data }
// "data" is what we need after the code is right (the user for a login, name + password hash for a new account).
const waiting = new Map();

const keyOf = (purpose, email) => purpose + ":" + email;
const hashCode = (code) => crypto.createHash("sha256").update(code).digest("hex");
const makeCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");

// Forget codes that have expired.
function sweep() {
  const now = Date.now();
  for (const [k, v] of waiting) if (v.expires < now) waiting.delete(k);
}

// Make a new code for this email. Returns { code } or, if one was sent a moment ago, { wait: seconds }.
function issueCode(purpose, email, data) {
  sweep();
  const key = keyOf(purpose, email);
  const old = waiting.get(key);
  if (old && Date.now() - old.sentAt < RESEND_MS) {
    old.data = data; // keep the latest details, but do not send another code yet
    return { wait: Math.ceil((RESEND_MS - (Date.now() - old.sentAt)) / 1000) };
  }
  const code = makeCode();
  waiting.set(key, { hash: hashCode(code), expires: Date.now() + CODE_MS, tries: 0, sentAt: Date.now(), data });
  return { code };
}

// Make a new code for a person who is already waiting (the "Send again" button).
function reissueCode(purpose, email) {
  sweep();
  const old = waiting.get(keyOf(purpose, email));
  if (!old) return { error: "expired" };
  return issueCode(purpose, email, old.data);
}

// Check the code the person typed. Returns { data } if it is right, otherwise { error, left? }.
function checkCode(purpose, email, typed) {
  sweep();
  const key = keyOf(purpose, email);
  const entry = waiting.get(key);
  if (!entry) return { error: "expired" };
  if (entry.tries >= MAX_TRIES) {
    waiting.delete(key);
    return { error: "locked" };
  }
  const a = Buffer.from(hashCode(String(typed || "").trim()), "hex");
  const b = Buffer.from(entry.hash, "hex");
  if (!crypto.timingSafeEqual(a, b)) {
    entry.tries += 1;
    return { error: "wrong", left: MAX_TRIES - entry.tries };
  }
  waiting.delete(key); // a code works only once
  return { data: entry.data };
}

module.exports = { issueCode, reissueCode, checkCode, RESEND_MS };
