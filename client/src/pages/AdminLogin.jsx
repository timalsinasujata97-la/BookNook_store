// pages/AdminLogin.jsx
// Shown on "/admin" before the admin logs in: an index card asking for email and password.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../utils/helpers';
import { useUser } from '../context/UserContext';
import { CodeStep } from '../components/CodeStep';

// The admin login. It looks like a library index card: ruled lines, a red margin, a punched hole and a stamp.
// It uses the same login as customers, including the email code: if the account is the admin, the page changes into the shelf manager.
export function AdminLogin({ user }) {
  const { signIn, signOut } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null); // set when the server has sent a code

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
      setPending(data); // password right: now ask for the code
    } catch {
      setError('Cannot reach the server. Is it running on port 5000?');
    }
  };

  return (
    <main className="idx">
      <div className="idx-card">
        <span className="idx-stamp" aria-hidden="true">Staff entrance</span>
        <p className="idx-call" aria-hidden="true">책방 · back room · no. 001</p>
        <h1>Welcome to admin's page</h1>

        {user ? (
          // Logged in, but with an account that is not the admin.
          <div className="idx-form">
            <p className="idx-sub">You are logged in as {user.name}. This page is only for the shop team.</p>
            <button className="btn btn-ink idx-submit" type="button" onClick={signOut}>Log out</button>
            <p className="idx-foot"><Link to="/">Back to the shop</Link></p>
          </div>
        ) : pending ? (
          // Step 2: the code that was emailed to the admin.
          <CodeStep
            look="idx"
            email={pending.email}
            purpose="login"
            devMode={pending.devMode}
            onDone={signIn}
            onBack={() => setPending(null)}
          />
        ) : (
          <form className="idx-form" onSubmit={submit}>
            <p className="idx-sub">Log in to continue.</p>
            <label className="idx-row">
              <span>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required autoFocus />
            </label>
            <label className="idx-row">
              <span>Password</span>
              <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
              <button className="idx-show" type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? 'Hide' : 'Show'}
              </button>
            </label>
            <button className="btn btn-ink idx-submit" type="submit">Log in</button>
            {error && <p className="idx-error" role="alert">{error}</p>}
          </form>
        )}

        <span className="idx-hole" aria-hidden="true"></span>
      </div>
    </main>
  );
}
