// App.jsx
// The whole website: providers, top bar, the routes (pages), footer, cart panel and payment pop-up.

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPopup } from './components/CheckoutPopup';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { Home } from './pages/Home';
import { LoginPage } from './pages/LoginPage';
import { NotFound } from './pages/NotFound';
import { RegisterPage } from './pages/RegisterPage';

export function App() {
  // Menu links (href starting with #): scroll to the section ourselves, then clear the # from the address bar.
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <BrowserRouter>
      <UserProvider>
      <CartProvider>
        <ScrollToTop />
        <TopBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
        <CartDrawer />
        <CheckoutPopup />
        <Toast />
      </CartProvider>
      </UserProvider>
    </BrowserRouter>
  );
}
