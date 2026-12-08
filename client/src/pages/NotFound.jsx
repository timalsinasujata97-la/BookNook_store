// pages/NotFound.jsx
// PAGE "*": shown when the address does not exist.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Home } from './Home';

export function NotFound() {
  return (
    <PageShell title="Page not found">
      <p className="page-note">That page doesn't exist. <Link to="/">Back to Home</Link></p>
    </PageShell>
  );
}
