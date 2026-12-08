// pages/RegisterPage.jsx
// PAGE "/register": create an account (talks to POST /api/register).

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../utils/helpers';
import { AuthShell, PasswordField } from '../components/AuthShell';
import { CodeStep } from '../components/CodeStep';
import { useUser } from '../context/UserContext';

// The Register page, in two steps: 1) name, email and password, 2) the 6-digit code that was sent to the email.
// The account is only made on the server after the code is right, so nobody can sign up with an email that is not theirs.
export function RegisterPage() {
  const { signIn } = useUser();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null); // set when the server has sent a code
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
      setPending(data); // details are fine: now ask for the code
    } catch {
      setError('Cannot reach the server. Is it running on port 5000?');
    }
  };
  if (pending) {
    return (
      <AuthShell title="Check your email" subtitle="Type the code to finish creating your account.">
        <CodeStep
          email={pending.email}
          purpose="register"
          devMode={pending.devMode}
          onDone={(data) => { signIn(data); navigate('/'); }}
          onBack={() => setPending(null)}
        />
      </AuthShell>
    );
  }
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
