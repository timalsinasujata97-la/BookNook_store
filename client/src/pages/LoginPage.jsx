// pages/LoginPage.jsx
// PAGE "/login": customer login (talks to POST /api/login).

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../utils/helpers';
import { AuthShell, PasswordField } from '../components/AuthShell';
import { useUser } from '../context/UserContext';

// The Login page. It only shows the form for now: there is no login on the server yet.
export function LoginPage() {
  const { signIn } = useUser();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const r = await fetch(`${API}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json();
      if (!r.ok) return setError(data.error || 'Login failed');
      signIn(data);
      navigate('/');
    } catch {
      setError('Cannot reach the server. Is it running on port 5000?');
    }
  };
  return (
    <AuthShell title="Welcome back" subtitle="Log in to Book Nook.">
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
        </label>
        <PasswordField label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-ink auth-submit" type="submit">Log in</button>
        {error && <p className="auth-msg auth-msg-error" role="alert">{error}</p>}
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}
