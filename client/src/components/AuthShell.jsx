// components/AuthShell.jsx
// The layout of the Login and Register pages, plus a password box with a Show/Hide button.

import { useState } from 'react';

// A nicer layout for the login pages: a blue panel with book spines on the left, the form on the right.
export function AuthShell({ title, subtitle, children }) {
  return (
    <main className="auth">
      <div className="auth-card">
        <aside className="auth-side" aria-hidden="true">
          <span className="auth-mark" lang="ko">책방</span>
          <p className="auth-quote">Stay a while. Leave with a story.</p>
          <div className="auth-spines">
            <i style={{ height: '62%', background: '#b23a2e' }}></i>
            <i style={{ height: '82%', background: '#c9a24a' }}></i>
            <i style={{ height: '48%', background: '#5f8f7d' }}></i>
            <i style={{ height: '72%', background: '#5a7fa0' }}></i>
            <i style={{ height: '56%', background: '#b23a2e' }}></i>
          </div>
        </aside>
        <section className="auth-main">
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}

// A password box with a Show/Hide button.
export function PasswordField({ label, value, onChange, autoFocus }) {
  const [show, setShow] = useState(false);
  return (
    <label className="auth-field">
      <span>{label}</span>
      <div className="auth-pw">
        <input type={show ? 'text' : 'password'} value={value} onChange={onChange} required autoFocus={autoFocus} />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
    </label>
  );
}
