'use client';

import { PASSWORD_MIN } from '@lt/shared';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { Logo } from '@/shared/logo';
import { ThemeToggle } from '@/shared/theme-toggle';
import { DoorLantern, DoorPlant } from './stoop';

type Mode = 'sign-in' | 'register';

interface Problem {
  field: 'email' | 'password';
  text: string;
}

const WINDOWS = Array.from({ length: PASSWORD_MIN }, (_, i) => i);

const COPY = {
  'sign-in': {
    title: 'Welcome back',
    intro: 'Your lights are still on.',
    button: 'Sign in',
    busy: 'Signing in…',
    endpoint: '/api/auth/login',
  },
  register: {
    title: 'Create your account',
    intro: 'It saves your place and your progress.',
    button: 'Create account',
    busy: 'Creating your account…',
    endpoint: '/api/auth/register',
  },
};

/**
 * The front of a house, with the form in its open door. While you choose a password, each character
 * lights a window, and the house has as many windows as a password needs characters. Once it is
 * long enough, the lanterns by the door light too.
 */
export function Doorway({ mode, next }: { mode: Mode; next: string }) {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [pending, setPending] = useState(false);
  const copy = COPY[mode];
  const registering = mode === 'register';
  const lit = registering ? password.length : PASSWORD_MIN;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (registering && password.length < PASSWORD_MIN) {
      setProblem({
        field: 'password',
        text: `That’s too short. Use at least ${PASSWORD_MIN} characters.`,
      });
      return;
    }
    const email = new FormData(event.currentTarget).get('email');
    setPending(true);
    setProblem(null);
    try {
      const response = await fetch(copy.endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        // Full navigation, so the proxy sees the new cookie. A new account sets up first.
        window.location.assign(registering ? '/start' : next);
        return;
      }
      setProblem(problemFor(mode, response.status));
    } catch {
      setProblem({
        field: 'password',
        text: 'Can’t reach the server right now. Check your connection and try again.',
      });
    }
    setPending(false);
  }

  return (
    <div className="facade">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header>
        <Logo />
        <ThemeToggle />
      </header>
      <main id="main">
        <ol aria-hidden="true">
          {WINDOWS.map((i) => (
            <li key={i} data-lit={i < lit || undefined} />
          ))}
        </ol>
        <div className="stoop">
          <DoorLantern side="left" lit={lit >= PASSWORD_MIN} />
          <DoorLantern side="right" lit={lit >= PASSWORD_MIN} />
          <DoorPlant side="left" />
          <DoorPlant side="right" />
          <div className="doorway">
            <form onSubmit={submit} onChange={() => setProblem(null)}>
              <div>
                <h1>{copy.title}</h1>
                <p>{copy.intro}</p>
              </div>
              <div>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  aria-invalid={problem?.field === 'email' || undefined}
                  aria-describedby={problem?.field === 'email' ? 'email-error' : undefined}
                  required
                />
                <ProblemText problem={problem} field="email" />
              </div>
              <div>
                <label htmlFor="password">Password</label>
                <div className="password">
                  <input
                    id="password"
                    type={visible ? 'text' : 'password'}
                    autoComplete={registering ? 'new-password' : 'current-password'}
                    aria-invalid={problem?.field === 'password' || undefined}
                    aria-describedby={
                      problem?.field === 'password'
                        ? 'password-error'
                        : registering
                          ? 'password-hint'
                          : undefined
                    }
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? 'Hide' : 'Show'}
                  </button>
                </div>
                {registering && problem?.field !== 'password' && (
                  <p id="password-hint">{hintFor(password.length)}</p>
                )}
                <ProblemText problem={problem} field="password" />
              </div>
              <button type="submit" disabled={pending} className="main-button">
                {pending ? copy.busy : copy.button}
              </button>
              <p>
                {registering ? 'Already have an account?' : 'New here?'}{' '}
                <Link href={pathWithNext(registering ? '/login' : '/register', next)}>
                  {registering ? 'Sign in' : 'Create an account'}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

function ProblemText({ problem, field }: { problem: Problem | null; field: Problem['field'] }) {
  if (problem?.field !== field) return null;
  return (
    <p id={`${field}-error`} role="alert" className="text-danger">
      {problem.text}
    </p>
  );
}

function hintFor(length: number): string {
  const missing = PASSWORD_MIN - length;
  if (length === 0) return `Use at least ${PASSWORD_MIN} characters.`;
  if (missing > 1) return `${missing} more characters.`;
  return missing === 1 ? 'One more character.' : 'That’s long enough.';
}

function problemFor(mode: Mode, status: number): Problem {
  if (status === 403 && mode === 'register')
    return { field: 'email', text: 'New accounts are currently closed.' };
  if (status === 409) return { field: 'email', text: 'This email already has an account.' };
  if (status === 400 && mode === 'register')
    return { field: 'email', text: 'Check the email address, then try again.' };
  return { field: 'password', text: messageFor(status) };
}

function messageFor(status: number): string {
  if (status === 429) return 'Too many attempts. Wait a minute, then try again.';
  if (status === 400 || status === 401) return 'Email or password is incorrect.';
  return 'Something went wrong. Please try again in a moment.';
}

function pathWithNext(path: string, next: string): string {
  return next === '/' ? path : `${path}?${new URLSearchParams({ next })}`;
}
