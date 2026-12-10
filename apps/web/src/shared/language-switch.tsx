'use client';

import { type CodeLanguage, usePreference } from './preferences';

const OPTIONS: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'both', label: 'Both' },
];

export function LanguageSwitch() {
  const [language, setLanguage] = usePreference('code');
  return (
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
  );
}
