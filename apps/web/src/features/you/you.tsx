'use client';

import { ArrowRight, Download, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAccount } from '@/shared/account';
import { useCodeLanguage } from '@/shared/language-switch';
import type { CodeLanguage, Preferences } from '@/shared/preference-options';
import { usePreference } from '@/shared/preferences';
import { Sign } from '@/shared/sign';
import { SignInLink } from '@/shared/sign-in-link';
import { HealthSettings } from './health-settings';
import { YourHouse } from './your-house';

type Theme = Preferences['theme'];

const THEMES: { value: Theme; label: string; icon: ReactNode }[] = [
  { value: 'dark', label: 'Night', icon: <Moon size={18} aria-hidden /> },
  { value: 'light', label: 'Day', icon: <Sun size={18} aria-hidden /> },
];
const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
];

/**
 * Your own house on the street: the key (your account and signing out), a room for each part of
 * Durba with its settings, and how Durba looks.
 */
export function You({ signOut }: { signOut: ReactNode }) {
  const { state, me } = useAccount();
  const [theme, setTheme] = usePreference('theme');
  const { language: code, choose: setCode } = useCodeLanguage();
  const setUp = me?.setup.setUp ?? [];

  return (
    <main id="main" className="you" aria-busy={state === 'loading'}>
      <div className="you-front">
        <div className="you-words">
          <Sign arabic="بيتك">Your house</Sign>
          <h1>Your account</h1>
          {state === 'visitor' ? (
            <>
              <p>
                You’re not signed in. Guides and problems are open to read; sign in to keep your
                progress and to use Health.
              </p>
              <div className="you-actions">
                <SignInLink className="main-button">Sign in</SignInLink>
                <Link href="/register" className="quiet-button">
                  Create an account
                </Link>
              </div>
            </>
          ) : state === 'offline' ? (
            <p>Your account can’t be reached right now. What’s on this device still works.</p>
          ) : (
            <>
              <p>
                Signed in as <strong className="you-email">{me?.email ?? '…'}</strong>
              </p>
              <div className="you-actions">{signOut}</div>
            </>
          )}
        </div>
        <div className="you-plot">
          <YourHouse
            initial={me?.email.charAt(0).toUpperCase()}
            prep={setUp.includes('prep')}
            health={setUp.includes('health')}
          />
        </div>
      </div>

      <div className="you-street">
        <section aria-labelledby="you-rooms" className="you-rooms">
          <h2 id="you-rooms">Your rooms</h2>
          <p className="you-lead">
            Each room keeps its own settings. A room’s window lights up once you use it.
          </p>
          <div className="you-room-list">
            <article id="prep" aria-labelledby="you-prep">
              <header>
                <RoomWindow lit={setUp.includes('prep')} />
                <h3 id="you-prep">
                  <Sign>Prep</Sign>
                </h3>
              </header>
              <Choice
                label="Code language"
                hint="Guides and problems show code in it. Where a page has no Java, it shows Python."
                options={LANGUAGES}
                value={code}
                onChange={setCode}
              />
              <RoomLinks>
                <Link href="/prep">
                  Go to Prep <ArrowRight size={18} aria-hidden />
                </Link>
                {state === 'ready' && (
                  <a href="/api/prep/progress" download="durba-prep.json">
                    Download your progress <Download size={18} aria-hidden />
                  </a>
                )}
              </RoomLinks>
            </article>

            <article id="health" aria-labelledby="you-health">
              <header>
                <RoomWindow lit={setUp.includes('health')} />
                <h3 id="you-health">
                  <Sign>Health</Sign>
                </h3>
              </header>
              {state === 'visitor' ? (
                <p className="you-note">
                  <SignInLink className="you-link">Sign in</SignInLink> to use Health: training,
                  food and weight.
                </p>
              ) : state !== 'ready' ? (
                <HealthSettings />
              ) : setUp.includes('health') ? (
                <>
                  <HealthSettings />
                  <RoomLinks>
                    <Link href="/health">
                      Go to Health <ArrowRight size={18} aria-hidden />
                    </Link>
                    <a href="/api/health/log" download="durba-health.json">
                      Download your log <Download size={18} aria-hidden />
                    </a>
                    <Link href="/health/setup">
                      Set up Health again <ArrowRight size={18} aria-hidden />
                    </Link>
                  </RoomLinks>
                </>
              ) : (
                <>
                  <p className="you-note">
                    Not set up yet. Setting it up takes a minute: your goal, your body and how you
                    train.
                  </p>
                  <Link href="/health/setup" className="main-button you-start">
                    Set up Health
                  </Link>
                </>
              )}
            </article>
          </div>
        </section>

        <section aria-labelledby="you-look" className="you-look">
          <h2 id="you-look">How Durba looks</h2>
          <Choice
            label="Theme"
            hint="Night is the town after dark. Day is the same town in daylight."
            options={THEMES}
            value={theme}
            onChange={setTheme}
          />
        </section>
      </div>
    </main>
  );
}

/** A small arched window, lit when the room is in use, as on the house above. */
function RoomWindow({ lit }: { lit: boolean }) {
  return (
    <span className="you-window" data-lit={lit || undefined}>
      <span className="sr-only">{lit ? 'In use' : 'Not used yet'}</span>
    </span>
  );
}

function RoomLinks({ children }: { children: ReactNode }) {
  return <div className="you-room-links">{children}</div>;
}

function Choice<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="you-choice">
      <legend>{label}</legend>
      <p>{hint}</p>
      <div>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.icon}
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
