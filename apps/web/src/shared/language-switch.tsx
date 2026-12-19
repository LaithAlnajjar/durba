'use client';

import { useEffect, useId, useSyncExternalStore } from 'react';
import { saveSetup, settingUp, useAccount } from './account';
import { LogoMark } from './logo';
import type { CodeLanguage } from './preference-options';
import { usePreference } from './preferences';

const OPTIONS: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
];
const JAVA = { value: 'java', label: 'Java' } as const;

/** Whether this browser has a language saved. Before the page is drawn, say yes, so nothing jumps. */
const useSavedHere = () =>
  useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem('lt:code') !== null,
    () => true,
  );

/** A language picked here before signing in is kept on the account, once. */
let adopting = false;

/**
 * The language for code: kept in the browser, and on the account once you're signed in, so the phone
 * and the laptop agree. `asked` is false until you've picked one, which Prep asks where code first
 * shows.
 */
export function useCodeLanguage() {
  const [language, setLanguage] = usePreference('code');
  const { state, me } = useAccount();
  const savedHere = useSavedHere();
  const setup = state === 'ready' ? me.setup : null;
  const fromAccount = setup?.code;

  // The account wins over this browser, but only when it changes, so a pick here isn't undone
  // while it's being saved.
  // biome-ignore lint/correctness/useExhaustiveDependencies: on the account's answer only
  useEffect(() => {
    if (fromAccount) setLanguage(fromAccount);
  }, [fromAccount]);

  useEffect(() => {
    if (!setup || setup.setUp.includes('prep') || !savedHere || adopting) return;
    adopting = true;
    void saveSetup({ ...settingUp(setup, 'prep'), code: language });
  }, [setup, savedHere, language]);

  const asked = state === 'loading' || savedHere || !!setup?.setUp.includes('prep');
  const choose = (next: CodeLanguage) => {
    setLanguage(next);
    if (setup) void saveSetup({ ...settingUp(setup, 'prep'), code: next });
  };
  return { language, choose, asked };
}

/**
 * Java is only offered where there is Java to show. Elsewhere, choosing it shows Python. The first time
 * code shows, it asks which language you code in instead, unless `ask` is false: a page that only
 * shows off some code shouldn't stop to ask.
 */
export function LanguageSwitch({ java = false, ask = true }: { java?: boolean; ask?: boolean }) {
  const { language, choose, asked } = useCodeLanguage();
  const id = useId();
  const options = java ? [...OPTIONS, JAVA] : OPTIONS;

  if (ask && !asked) {
    return (
      <fieldset
        aria-describedby={id}
        className="mb-3 rounded border border-line bg-raised px-4 py-3"
      >
        <legend className="float-left flex w-full items-center gap-2 font-display text-xl font-semibold text-heading">
          <LogoMark className="w-5 flex-none" />
          Which language do you code in?
        </legend>
        <p id={id} className="clear-left pt-0.5 text-[0.9375rem] text-muted">
          Code shows in it from now on. You can switch any time.
        </p>
        <div className="mt-2.5 grid max-w-sm grid-cols-3 gap-2">
          {[...OPTIONS, JAVA].map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => choose(value)}
              className="min-h-11 rounded border border-line px-2 font-display text-lg font-semibold text-heading hover:border-accent"
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <fieldset className="code-switch">
      <legend className="sr-only">Code language</legend>
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === (language === 'java' && !java ? 'python' : language)}
          onClick={() => choose(value)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}
