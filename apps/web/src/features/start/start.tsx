'use client';

import type { Module } from '@lt/shared';
import { BookOpen, HeartPulse } from 'lucide-react';
import { useState } from 'react';
import { saveSetup, useAccount } from '@/shared/account';
import { LogoMark } from '@/shared/logo';
import type { CodeLanguage } from '@/shared/preference-options';
import { usePreference } from '@/shared/preferences';
import { SignInTo } from '@/shared/sign-in-link';

const MODULES = [
  {
    module: 'prep',
    name: 'Interview prep',
    words: 'Guides, problems and reviews for coding and system design interviews.',
    Icon: BookOpen,
  },
  {
    module: 'health',
    name: 'Health',
    words: 'Training, food and weight, with a calorie target that learns from you.',
    Icon: HeartPulse,
  },
] as const;

const LANGUAGES: { value: CodeLanguage; name: string }[] = [
  { value: 'python', name: 'Python' },
  { value: 'typescript', name: 'TypeScript' },
  { value: 'java', name: 'Java' },
];

/**
 * Setting up Durba: what you want it for, then each module's own setting up. Prep only needs to know
 * the language for code; Health has its own steps at `/start/health`.
 */
export function Start() {
  const { state, me } = useAccount();
  const [picked, setPicked] = useState<Module[]>([]);
  const [step, setStep] = useState<'modules' | 'code'>('modules');
  const [code, setCode] = usePreference('code');
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const toggle = (module: Module) =>
    setPicked((list) =>
      list.includes(module) ? list.filter((m) => m !== module) : [...list, module],
    );

  async function finish() {
    setSaving(true);
    const health = picked.includes('health');
    const saved = await saveSetup({ modules: picked, done: !health });
    setSaving(false);
    if (!saved) return setFailed(true);
    window.location.assign(health ? '/start/health' : '/');
  }

  if (state === 'visitor') {
    return (
      <main id="main" className="setup">
        <SignInTo>set up Durba</SignInTo>
      </main>
    );
  }

  return (
    <main id="main" className="setup" aria-busy={state === 'loading'}>
      <LogoMark className="setup-mark" />
      {step === 'modules' ? (
        <>
          <h1>Welcome to Durba</h1>
          <p className="setup-lead">
            What do you want it for? Pick one or both. You can change this later in You.
          </p>
          <fieldset className="setup-choices">
            <legend className="sr-only">Modules</legend>
            {MODULES.map(({ module, name, words, Icon }) => (
              <button
                key={module}
                type="button"
                aria-pressed={picked.includes(module)}
                onClick={() => toggle(module)}
              >
                <Icon size={26} strokeWidth={1.75} aria-hidden />
                <span>
                  <b>{name}</b>
                  {words}
                </span>
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className="health-main setup-next"
            disabled={picked.length === 0 || saving || !me}
            onClick={() => (picked.includes('prep') ? setStep('code') : finish())}
          >
            Continue
          </button>
        </>
      ) : (
        <>
          <h1>Code in which language?</h1>
          <p className="setup-lead">
            Every guide and problem shows its code in this one. You can switch on any page.
          </p>
          <fieldset className="setup-choices" data-row>
            <legend className="sr-only">Code language</legend>
            {LANGUAGES.map(({ value, name }) => (
              <button
                key={value}
                type="button"
                aria-pressed={code === value}
                onClick={() => setCode(value)}
              >
                <b>{name}</b>
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className="health-main setup-next"
            disabled={saving}
            onClick={finish}
          >
            {picked.includes('health') ? 'Continue to Health' : 'Done'}
          </button>
          <button
            type="button"
            className="health-text setup-back"
            onClick={() => setStep('modules')}
          >
            Back
          </button>
        </>
      )}
      {failed && (
        <p role="alert" className="health-note">
          That couldn’t be saved. Check the connection and try again.
        </p>
      )}
    </main>
  );
}
