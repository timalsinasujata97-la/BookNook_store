# Book Nook: independent bookstore website

A full-stack project: a **React** website (frontend), a **Node.js + Express** server (backend) and a **MySQL** database.

## How to run (Windows + XAMPP)

1. Start **MySQL** in the XAMPP Control Panel. Open phpMyAdmin and import `server/booknook_db.sql` (creates `booknook_db` with the `books` table).
2. Backend (terminal 1):
   ```
   cd server
   npm install
   node server.js        # http://localhost:5000
   ```
3. Frontend (terminal 2):
   ```
   cd client
   npm install
   npm run dev           # http://localhost:5173
   ```
4. Admin: register with the email set in `server/config/settings.js` (`ADMIN_EMAIL`). That account becomes the admin and can add or remove books on `/admin`.
5. Email codes: see **Email verification** below. Without any setup the 6-digit code is printed in the server terminal, so everything still works for a demo.

## How the parts talk to each other

```
Browser (React, :5173)  --fetch-->  Express server (:5000)  --SQL-->  MySQL (booknook_db)
```

## Frontend: `client/src/`

| Folder / file | What it holds |
|---|---|
| `main.jsx` | Starting point: draws `<App />` into the page. |
| `App.jsx` | Providers, top bar, the **routes** (which page shows at which address), footer, cart panel, payment pop-up. |
| `pages/` | One file per page (see the table below). |
| `components/` | Reusable parts: TopBar, Hero, BookCard, SearchBox, Books, CartDrawer, CheckoutPopup, CodeStep (the email code box), Toast ... |
| `context/` | Shared state: `CartContext` (cart, saved in the browser) and `UserContext` (who is logged in). |
| `utils/` | Small helpers: `helpers.js` (money format, server address) and `card.js` (card number checks). |
| `style.css` | All the design (card-catalog look). |

### Pages

| Address | File | What it does | Server call |
|---|---|---|---|
| `/` | `pages/Home.jsx` | Hero, our story, book shelf with search and categories, quote, visit | `GET /api/books`, `GET /api/search` |
| `/cart` | `pages/CartPage.jsx` | Full-size cart | none (cart lives in the browser) |
| `/login` | `pages/LoginPage.jsx` | Customer login: password, then an email code | `POST /api/login`, `POST /api/verify` |
| `/register` | `pages/RegisterPage.jsx` | Create an account: details, then an email code | `POST /api/register`, `POST /api/verify` |
| `/admin` | `pages/AdminLogin.jsx` + `pages/AdminPage.jsx` | Admin login (with email code), then the shelf manager (add / remove books) | `POST /api/login`, `POST /api/verify`, `POST /api/books`, `DELETE /api/books/:id` |
| any other | `pages/NotFound.jsx` | "Page not found" | none |

## Backend: `server/`

| Folder / file | What it holds |
|---|---|
| `server.js` | Starting point: sets up Express and mounts the routes. |
| `config/db.js` | MySQL connection and the `users` table. |
| `config/settings.js` | Admin email, login length, port. |
| `config/mail.js` | Mail account used to send the verification codes (optional). |
| `routes/books.js` | `GET /api/books`, `POST /api/books` (admin), `DELETE /api/books/:id` (admin). |
| `routes/auth.js` | `POST /api/register`, `POST /api/login`, `POST /api/verify`, `POST /api/resend`, `GET /api/me`, `POST /api/logout`. |
| `routes/search.js` | `GET /api/search?q=...` searches Open Library and gives each book a price. |
| `middleware/requireAdmin.js` | Blocks the admin routes unless a logged-in admin sends the request. |
| `services/sessions.js` | Login tokens kept in memory (8 hours). |
| `services/emailCodes.js` | The 6-digit codes: hashed, used once, 10 minutes, 5 tries, resend every 30 s. |
| `services/mailer.js` | Sends the code by email (nodemailer), or prints it in the terminal if no mail account is set. |
| `utils/password.js` | Salted scrypt password hashing. |
| `Book_Photos/` | The cover pictures, served at `/book-photos/...`. |
| `booknook_db.sql` | Creates the database and the starting books. |

## Email verification

Every login and every new account needs a 6-digit code that is sent to the person's email.

1. **Sign up:** name, email and password are checked, a code is emailed, and the account is only created after the code is typed correctly. Nobody can sign up with an email that is not theirs.
2. **Log in:** after the password is right, a code is emailed. The token is only given after the code is right. The admin login works the same way.
3. A code works once, lasts 10 minutes, allows 5 wrong tries and can be sent again every 30 seconds. Codes are kept in memory as hashes, never in the database.

**Turning on real emails (Gmail):**
1. In your Google account turn on 2-Step Verification, then create an **App password** (Google Account, Security, App passwords).
2. In the `server` folder run `npm install` (this installs `nodemailer`).
3. Create the file `server/config/mail.local.json`:
   ```json
   { "user": "your.address@gmail.com", "pass": "the-16-letter-app-password" }
   ```
4. Restart `node server.js`. This file is in `.gitignore`, so the password never goes to GitHub.

**Without a mail account** the server prints the code in its terminal instead of sending an email. The page says so. Use this for tests and demos.

## Security notes

- Passwords are saved as salted scrypt hashes, never as typed.
- Login needs the password **and** a code sent to the email (two steps).
- The admin pages are protected **on the server** (`requireAdmin`); hiding the page in React is only for looks.
- The payment pop-up checks card details for typing mistakes only. It does not send or store them and does not charge anything. A real shop needs a payment company (KakaoPay, PortOne, ...).
