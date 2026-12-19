'use client';

import { PASSWORD_MIN } from '@lt/shared';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { Logo } from '@/shared/logo';
import { ThemeToggle } from '@/shared/theme-toggle';
import { type Mode, NETWORK_PROBLEM, type Problem, problemFor } from './problem';
import {
  CorniceStrip,
  DoorLantern,
  DoorPlant,
  DoorVine,
  FacadeWindow,
  OliveTree,
  PavementLamp,
} from './stoop';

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
 * long enough, the lanterns by the door light too. The fanlight over the door lights once the email
 * looks like one.
 */
export function Doorway({ mode, next }: { mode: Mode; next: string }) {
  const [password, setPassword] = useState('');
  const [emailOk, setEmailOk] = useState(false);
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
        // Full navigation, so the proxy sees the new cookie. A new account goes back to where it
        // came from, or else to Prep, since it has no last room for `/` to send it to yet.
        window.location.assign(registering && next === '/' ? '/prep' : next);
        return;
      }
      setProblem(problemFor(mode, response.status));
    } catch {
      setProblem({ field: 'password', text: NETWORK_PROBLEM });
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
      <CorniceStrip />
      <main id="main">
        <ol aria-hidden="true">
          {WINDOWS.map((i) => (
            <li key={i} data-lit={i < lit || undefined}>
              <FacadeWindow lit={i < lit} seed={i * 5 + 3} />
            </li>
          ))}
        </ol>
        <div className="stoop">
          <DoorVine />
          <DoorLantern side="left" lit={lit >= PASSWORD_MIN} />
          <DoorLantern side="right" lit={lit >= PASSWORD_MIN} />
          <DoorPlant side="left" />
          <DoorPlant side="right" />
          <div className="doorway" data-lit={emailOk || undefined}>
            <div className="fanlight" />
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
                  onChange={(event) =>
                    setEmailOk(event.target.value !== '' && event.target.validity.valid)
                  }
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
      <PavementLamp />
      <OliveTree />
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

function pathWithNext(path: string, next: string): string {
  return next === '/' ? path : `${path}?${new URLSearchParams({ next })}`;
}
