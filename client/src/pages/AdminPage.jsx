// pages/AdminPage.jsx
// PAGE "/admin": the shelf manager where the admin adds and removes books.
// Clicking Admin asks for the admin email and password first. The server checks the admin too, so hiding the page is only for looks.

import { useEffect, useState } from 'react';
import { API, coverUrl, hideBroken, won } from '../utils/helpers';
import { Books } from '../components/Books';
import { useUser } from '../context/UserContext';
import { AdminLogin } from './AdminLogin';

export function AdminPage() {
  const { user, token, loading, signOut } = useUser();
  const [books, setBooks] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState({ title: '', author: '', price: '', category: '', cover: '' });

  const isAdmin = !!user?.isAdmin;
  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const loadBooks = () =>
    fetch(`${API}/api/books`).then((r) => r.json()).then(setBooks).catch(() => setError('Could not load the books. Is the server running?'));

  useEffect(() => {
    if (isAdmin) loadBooks();
  }, [isAdmin]);

  // The server says no: a 401 means the login ended, a 403 means this account is not the admin.
  const checkAuth = (r) => {
    if (r.status === 401) {
      signOut();
      setError('Your login ended. Please log in again.');
      return false;
    }
    if (r.status === 403) {
      setError('Only the admin can change the books.');
      return false;
    }
    return true;
  };

  const addBook = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const r = await fetch(`${API}/api/books`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ ...form, price: Number(form.price) }),
    });
    if (!checkAuth(r)) return;
    const data = await r.json();
    if (!r.ok) return setError(data.error || 'Could not add the book');
    setNotice(`Added “${data.title}” to the shelves.`);
    setForm({ title: '', author: '', price: '', category: form.category, cover: '' });
    loadBooks();
  };

  const removeBook = async (book) => {
    if (!window.confirm(`Remove “${book.title}” from the shop?`)) return;
    setError('');
    setNotice('');
    const r = await fetch(`${API}/api/books/${book.id}`, { method: 'DELETE', headers: authHeaders });
    if (!checkAuth(r)) return;
    if (!r.ok) return setError('Could not remove the book');
    setNotice(`Removed “${book.title}”.`);
    loadBooks();
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const categories = [...new Set(books.map((b) => b.category))].filter(Boolean).sort();
  const total = books.reduce((s, b) => s + Number(b.price || 0), 0);
  const q = filter.trim().toLowerCase();
  const shown = books.filter((b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q));
  // Still asking the server who is logged in: show nothing yet.
  if (loading) return null;
  // Not logged in, or not the admin: ask for the admin email and password.
  if (!isAdmin) return <AdminLogin user={user} />;

  return (
    <main className="adm">
      <header className="adm-head">
        <div>
          <h1>Shelf manager</h1>
          <p>Add new books to the shop or take old ones off the shelves.</p>
        </div>
        <div className="adm-who-row">
          <span className="adm-who">Admin · {user.name}</span>
          <button className="btn btn-butter adm-logout" type="button" onClick={signOut}>Log out</button>
        </div>
      </header>

      {error && <div className="adm-msg adm-msg-error" role="alert">{error}</div>}
      {notice && <div className="adm-msg" role="status">{notice}</div>}

      <div className="adm-stats">
        <div className="adm-stat"><strong>{books.length}</strong><span>Books on the shelves</span></div>
        <div className="adm-stat"><strong>{categories.length}</strong><span>Categories</span></div>
        <div className="adm-stat"><strong>{won(total)}</strong><span>Value of all books</span></div>
      </div>

      <div className="adm-grid">
        <section className="adm-card">
          <h2>Add a book</h2>
          <form className="adm-form" onSubmit={addBook}>
            <fieldset>
              <label><span>Title</span><input value={form.title} onChange={set('title')} required /></label>
              <label><span>Author</span><input value={form.author} onChange={set('author')} required /></label>
              <div className="adm-row">
                <label><span>Price (₩)</span><input type="number" min="1" step="1" value={form.price} onChange={set('price')} required /></label>
                <label><span>Category</span>
                  <input list="adm-categories" value={form.category} onChange={set('category')} required />
                  <datalist id="adm-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
                </label>
              </div>
              <label><span>Cover picture (optional)</span>
                <input value={form.cover} onChange={set('cover')} placeholder="/book-photos/Fiction/name.jpg or https://…" />
              </label>
              {form.cover && <img className="adm-preview" src={coverUrl(form.cover)} alt="Cover preview" onError={hideBroken} />}
              <button className="btn btn-ink" type="submit">Add book</button>
            </fieldset>
          </form>
        </section>

        <section className="adm-card">
          <div className="adm-toolbar">
            <h2>Books in the shop</h2>
            <input type="search" className="adm-search" placeholder="Search title, author or category" aria-label="Search the books" value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Book</th><th>Category</th><th>Price</th><th><span className="sr-only">Remove</span></th></tr></thead>
              <tbody>
                {shown.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className="adm-book">
                        <img src={coverUrl(b.cover)} alt="" onError={hideBroken} />
                        <div><strong>{b.title}</strong><span>{b.author}</span></div>
                      </div>
                    </td>
                    <td><span className="adm-tag">{b.category}</span></td>
                    <td>{won(b.price)}</td>
                    <td><button className="adm-remove" type="button" onClick={() => removeBook(b)}>Remove</button></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan="4" className="adm-empty">No books match.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
