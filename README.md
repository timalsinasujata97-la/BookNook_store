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
| `components/` | Reusable parts: TopBar, Hero, BookCard, SearchBox, Books, CartDrawer, CheckoutPopup, Toast ... |
| `context/` | Shared state: `CartContext` (cart, saved in the browser) and `UserContext` (who is logged in). |
| `utils/` | Small helpers: `helpers.js` (money format, server address) and `card.js` (card number checks). |
| `style.css` | All the design (card-catalog look). |

### Pages

| Address | File | What it does | Server call |
|---|---|---|---|
| `/` | `pages/Home.jsx` | Hero, our story, book shelf with search and categories, quote, visit | `GET /api/books`, `GET /api/search` |
| `/cart` | `pages/CartPage.jsx` | Full-size cart | none (cart lives in the browser) |
| `/login` | `pages/LoginPage.jsx` | Customer login | `POST /api/login` |
| `/register` | `pages/RegisterPage.jsx` | Create an account | `POST /api/register` |
| `/admin` | `pages/AdminLogin.jsx` + `pages/AdminPage.jsx` | Admin login, then the shelf manager (add / remove books) | `POST /api/login`, `POST /api/books`, `DELETE /api/books/:id` |
| any other | `pages/NotFound.jsx` | "Page not found" | none |

## Backend: `server/`

| Folder / file | What it holds |
|---|---|
| `server.js` | Starting point: sets up Express and mounts the routes. |
| `config/db.js` | MySQL connection and the `users` table. |
| `config/settings.js` | Admin email, login length, port. |
| `routes/books.js` | `GET /api/books`, `POST /api/books` (admin), `DELETE /api/books/:id` (admin). |
| `routes/auth.js` | `POST /api/register`, `POST /api/login`, `GET /api/me`, `POST /api/logout`. |
| `routes/search.js` | `GET /api/search?q=...` searches Open Library and gives each book a price. |
| `middleware/requireAdmin.js` | Blocks the admin routes unless a logged-in admin sends the request. |
| `services/sessions.js` | Login tokens kept in memory (8 hours). |
| `utils/password.js` | Salted scrypt password hashing. |
| `Book_Photos/` | The cover pictures, served at `/book-photos/...`. |
| `booknook_db.sql` | Creates the database and the starting books. |

## Security notes

- Passwords are saved as salted scrypt hashes, never as typed.
- The admin pages are protected **on the server** (`requireAdmin`); hiding the page in React is only for looks.
- The payment pop-up checks card details for typing mistakes only. It does not send or store them and does not charge anything. A real shop needs a payment company (KakaoPay, PortOne, ...).
