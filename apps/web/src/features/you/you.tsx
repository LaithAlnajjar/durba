'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAccount } from '@/shared/account';
import { useCodeLanguage } from '@/shared/language-switch';
import type { CodeLanguage, Preferences } from '@/shared/preference-options';
import { usePreference } from '@/shared/preferences';
import { SignInLink } from '@/shared/sign-in-link';

type Theme = Preferences['theme'];

const THEMES: { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];
const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
];

/** The account, how Durba looks, the code language, Health's settings, your data, and signing out. */
export function You({ signOut }: { signOut: ReactNode }) {
  const { state, me } = useAccount();
  const [theme, setTheme] = usePreference('theme');
  const { language: code, choose: setCode } = useCodeLanguage();
  return (
    <main id="main" className="you" aria-busy={state === 'loading'}>
      <header className="health-top">
        <h1>You</h1>
      </header>

      {state === 'visitor' ? (
        <section className="health-card">
          <h2>Not signed in</h2>
          <p className="health-note mt-1 mb-4">
            The guides and problems are open to read. Sign in to save progress and to use Health.
          </p>
          <div className="you-pair">
            <SignInLink className="health-main">Sign in</SignInLink>
            <Link href="/register" className="health-plain">
              Create an account
            </Link>
          </div>
        </section>
      ) : (
        <section className="health-card">
          <p className="health-note">Signed in as</p>
          <p className="you-email">{me?.email ?? ' '}</p>
        </section>
      )}

      <section aria-labelledby="you-look">
        <h2 id="you-look" className="you-heading">
          How it looks
        </h2>
        <div className="health-card you-settings">
          <Choice label="Theme" options={THEMES} value={theme} onChange={setTheme} />
          <Choice label="Code in" options={LANGUAGES} value={code} onChange={setCode} />
        </div>
      </section>

      {state !== 'visitor' && (
        <>
          <section aria-labelledby="you-health">
            <h2 id="you-health" className="you-heading">
              Health
            </h2>
            <ul className="health-list">
              <Row href="/health/goal">Goal, body and targets</Row>
              <Row href="/health/goal#fasting">Fasting and prayer times</Row>
              <Row href="/health/check-in">Weekly check-in</Row>
              <Row href="/health/setup">Set up Health again</Row>
            </ul>
          </section>

          <section aria-labelledby="you-data">
            <h2 id="you-data" className="you-heading">
              Your data
            </h2>
            <ul className="health-list">
              <Row href="/api/health/log" download="durba-health.json">
                Download your Health log
              </Row>
              <Row href="/api/prep/progress" download="durba-prep.json">
                Download your Prep progress
              </Row>
            </ul>
          </section>

          <div className="mt-2">{signOut}</div>
        </>
      )}
    </main>
  );
}

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="you-choice">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Row({
  href,
  download,
  children,
}: {
  href: string;
  download?: string;
  children: ReactNode;
}) {
  const inner = (
    <>
      <span className="flex-1">{children}</span>
      <ChevronRight size={18} aria-hidden className="text-muted" />
    </>
  );
  return (
    <li>
      {download ? (
        <a href={href} download={download}>
          {inner}
        </a>
      ) : (
        <Link href={href}>{inner}</Link>
      )}
    </li>
  );
}
