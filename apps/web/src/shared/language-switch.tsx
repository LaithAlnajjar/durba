'use client';

import type { CodeLanguage } from './preference-options';
import { usePreference } from './preferences';

const OPTIONS: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'both', label: 'Both' },
];
const JAVA = { value: 'java', label: 'Java' } as const;

/** Java is only offered where there is Java to show. Elsewhere, choosing it shows Python. */
export function LanguageSwitch({ java = false }: { java?: boolean }) {
  const [language, setLanguage] = usePreference('code');
  return (
    <fieldset className="code-switch">
      <legend className="sr-only">Code language</legend>
      {(java ? [...OPTIONS, JAVA] : OPTIONS).map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === (language === 'java' && !java ? 'python' : language)}
          onClick={() => setLanguage(value)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}
