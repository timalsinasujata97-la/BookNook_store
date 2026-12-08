// components/TopBar.jsx
// The top bar: logo, menu with icons, login/logout and the Cart button.

import { Link, useLocation } from 'react-router-dom';
import { Books } from './Books';
import { CartIcon, Icon } from './Icons';
import { Visit } from './Visit';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { Home } from '../pages/Home';

export function TopBar() {
  const { count, openCart } = useCart();
  const { user, signOut } = useUser();
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  // On the Home page the menu scrolls to a section. On every other page it goes back to Home.
  const item = (hash, label, icon) => {
    const inside = <><Icon name={icon} />{label}</>;
    return onHome ? <a href={`#${hash}`}>{inside}</a> : <Link to="/">{inside}</Link>;
  };
  return (
    <header className="topbar">
      {onHome ? (
        <a className="brand" href="#home">
          <span className="brand-mark" lang="ko">책방</span>
          <span className="brand-text">Book Nook<small>Independent bookstore</small></span>
        </a>
      ) : (
        <Link className="brand" to="/">
          <span className="brand-mark" lang="ko">책방</span>
          <span className="brand-text">Book Nook<small>Independent bookstore</small></span>
        </Link>
      )}

      <nav aria-label="Main">
        {item('home', 'Home', 'home')}
        {item('about', 'Our story', 'story')}
        {item('books', 'Books', 'books')}
        {item('visit', 'Visit', 'visit')}
        <Link to="/admin"><Icon name="admin" />Admin</Link>
        {user ? (
          <>
            <span className="nav-user">Hi, {user.name}</span>
            <a href="/" onClick={(e) => { e.preventDefault(); signOut(); }}><Icon name="logout" />Log out</a>
          </>
        ) : (
          <Link to="/login"><Icon name="login" />Login</Link>
        )}
      </nav>

      <button className="cart-button" type="button" aria-label="Open cart" onClick={openCart}>
        <CartIcon size={18} />
        Cart <span>{count}</span>
      </button>
    </header>
  );
}
