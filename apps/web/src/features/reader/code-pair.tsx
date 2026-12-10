'use client';

import type { ReactNode } from 'react';
import { type CodeLanguage, usePreference } from '@/shared/preferences';

const OPTIONS: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'both', label: 'Both' },
];

/** Both languages are in the page; CSS shows the chosen one, so switching never reloads. */
export function CodePair({ children }: { children: ReactNode }) {
  const [language, setLanguage] = usePreference('code');
  return (
    <div className="code-pair">
      <fieldset className="code-switch">
        <legend className="sr-only">Code language</legend>
        {OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={language === value}
            onClick={() => setLanguage(value)}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <div className="code-pair-body">{children}</div>
    </div>
  );
}
