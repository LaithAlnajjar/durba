'use client';

import { type FormEvent, useState } from 'react';
import { safeNext } from './safe-next';

const field =
  'mt-1.5 w-full rounded border border-line bg-raised px-3 py-2.5 text-ink outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30';

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      if (response.ok) {
        // Full navigation, so the proxy sees the new cookie.
        window.location.assign(safeNext(new URLSearchParams(window.location.search).get('next')));
        return;
      }
      setError(messageFor(response.status));
    } catch {
      setError("Can't reach the server. Check that it's running, then try again.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-lamp px-4 py-2.5 font-display text-xl font-bold text-on-lamp hover:brightness-110 disabled:opacity-60"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

function messageFor(status: number): string {
  if (status === 400 || status === 401) return 'Email or password is incorrect.';
  if (status === 429) return 'Too many attempts. Wait a minute, then try again.';
  return "Can't sign in right now. Check that the API is running, then try again.";
}
