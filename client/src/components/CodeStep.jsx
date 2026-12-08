// components/CodeStep.jsx
// Step 2 of logging in or signing up: type the 6-digit code that was sent to your email.
// Used by the Login page, the Register page and the Admin login.
//   email     the address the code was sent to
//   purpose   "login" or "register" (the server needs to know which one)
//   devMode   true when the server has no email account set up and only prints the code in its terminal
//   onDone    called with { token, user } when the code is right
//   onBack    called when the person wants to go back and use a different email
//   look      "auth" for the Login and Register pages, "idx" for the Admin index card

import { useEffect, useState } from 'react';
import { API } from '../utils/helpers';

const RESEND_SECONDS = 30; // the same wait as the server (services/emailCodes.js)

// Class names for the two looks, so the same code works on both pages.
const LOOKS = {
  auth: { form: 'auth-form', field: 'auth-field', note: 'auth-msg', error: 'auth-msg auth-msg-error', submit: 'btn btn-ink auth-submit', foot: 'auth-switch' },
  idx: { form: 'idx-form', field: 'idx-row', note: 'idx-sub', error: 'idx-error', submit: 'btn btn-ink idx-submit', foot: 'idx-foot' },
};

export function CodeStep({ email, purpose, devMode, onDone, onBack, look = 'auth' }) {
  const c = LOOKS[look];
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS); // seconds until "Send again" works

  // Count down once a second.
  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // Only digits, at most 6.
  const onType = (e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6));

  const post = async (path, body) => {
    const r = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return { ok: r.ok, data: await r.json() };
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const { ok, data } = await post('/api/verify', { email, purpose, code });
      if (!ok) {
        setCode('');
        return setError(data.error || 'That code is not right');
      }
      onDone(data);
    } catch {
      setError('Cannot reach the server. Is it running on port 5000?');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError('');
    setInfo('');
    try {
      const { ok, data } = await post('/api/resend', { email, purpose });
      if (!ok) return setError(data.error || 'Could not send a new code');
      setSeconds(data.wait || RESEND_SECONDS);
      setInfo(devMode ? 'A new code was printed in the server terminal.' : 'A new code is on its way.');
    } catch {
      setError('Cannot reach the server. Is it running on port 5000?');
    }
  };

  return (
    <form className={`${c.form} code-step`} onSubmit={submit}>
      <p className={c.note}>
        We sent a 6-digit code to <strong>{email}</strong>. It works for 10 minutes.
      </p>
      {devMode && (
        <p className={c.note}>
          No email account is set up on the server yet, so the code is shown in the server terminal (the window where you ran node server.js).
        </p>
      )}
      <label className={c.field}>
        <span>Verification code</span>
        <input
          className="code-input"
          value={code}
          onChange={onType}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          maxLength={6}
          required
          autoFocus
        />
      </label>
      <button className={c.submit} type="submit" disabled={code.length < 6 || busy}>
        {busy ? 'Checking...' : 'Verify'}
      </button>
      {error && <p className={c.error} role="alert">{error}</p>}
      {info && <p className={c.note} role="status">{info}</p>}
      <p className={c.foot}>
        <button className="code-link" type="button" onClick={resend} disabled={seconds > 0}>
          {seconds > 0 ? `Send the code again in ${seconds}s` : 'Send the code again'}
        </button>
        {' · '}
        <button className="code-link" type="button" onClick={onBack}>Use a different email</button>
      </p>
    </form>
  );
}
