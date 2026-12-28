'use client';

import { useState, type FormEvent } from 'react';

export function AdminLoginForm() {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !password) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/session', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Sign-in failed.');
      window.location.assign('/admin/applications');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Sign-in failed.');
      setBusy(false);
    }
  }

  return <form noValidate onSubmit={submit} className="admin-login-form" aria-busy={busy}>
    <label htmlFor="admin-password">Admin password</label>
    <input id="admin-password" type="password" autoComplete="current-password" value={password}
      aria-invalid={Boolean(error)} aria-describedby={error ? 'admin-login-error' : undefined}
      onChange={event => setPassword(event.target.value)} />
    {error && <p id="admin-login-error" role="alert">{error}</p>}
    <button type="submit" disabled={busy || !password}>{busy ? 'Signing in…' : 'Open dashboard →'}</button>
  </form>;
}
