// components/ScrollToTop.jsx
// Scrolls to the top of the page whenever the page (route) changes.

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Go back to the top whenever the page changes.
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
