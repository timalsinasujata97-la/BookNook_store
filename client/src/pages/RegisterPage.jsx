// pages/RegisterPage.jsx
// PAGE "/register": create an account (talks to POST /api/register).

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../utils/helpers';
import { AuthShell, PasswordField } from '../components/AuthShell';
import { useUser } from '../context/UserContext';

// The Register page: makes a new customer account, then logs in.
export function RegisterPage() {
  const { signIn } = useUser();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const r = await fetch(`${API}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await r.json();
      if (!r.ok) return setError(data.error || 'Could not create the account');
      signIn(data);
      navigate('/');
    } catch {
      setError('Cannot reach the server. Is it running on port 5000?');
    }
  };
  return (
    <AuthShell title="Create an account" subtitle="Join Book Nook. It only takes a minute.">
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field">
          <span>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="auth-field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
        </label>
        <PasswordField label="Password (6 or more characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-ink auth-submit" type="submit">Create account</button>
        {error && <p className="auth-msg auth-msg-error" role="alert">{error}</p>}
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
