'use client';

import { Moon, Sun } from 'lucide-react';
import { usePreference } from './preferences';

export function ThemeToggle() {
  const [theme, setTheme] = usePreference('theme');
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Use ${next} theme`}
      title={`Use ${next} theme`}
      className="icon-button"
    >
      {theme === 'dark' ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  );
}
