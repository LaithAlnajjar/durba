'use client';

import { ChevronRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useId, useState } from 'react';
import { usePreference } from './preferences';
import { useShownPath } from './shown-path';
import { SignInLink } from './sign-in-link';

const MORE = [
  { href: '/train', name: 'Train', signedIn: true },
  { href: '/companies', name: 'Companies' },
  { href: '/design', name: 'System design' },
  { href: '/learn/patterns', name: 'Patterns' },
  { href: '/learn/glossary', name: 'Glossary' },
  { href: '/learn/notes', name: 'My notes', signedIn: true },
];

/** On phones: the places that don't fit in the tab bar, the theme, and signing out. */
export function PhoneMenu({ signOut }: { signOut: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = usePreference('theme');
  const pathname = useShownPath();
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <div className="phone-menu">
      <button
        type="button"
        className="icon-button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? 'Close menu' : 'Menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
      </button>
      <div id={id} className="phone-sheet" hidden={!open}>
        <nav aria-label="More places">
          <ul>
            {MORE.map(({ href, name, signedIn }) => (
              <li key={href} className={signedIn ? 'visitor:hidden' : undefined}>
                <Link
                  href={href}
                  aria-current={pathname.startsWith(href) ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {name}
                  <ChevronRight size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-5 flex items-center gap-3">
          {/* biome-ignore lint/a11y/useSemanticElements: two toggle buttons read better than radios here */}
          <div role="group" aria-label="Theme" className="theme-choice">
            <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>
              Night
            </button>
            <button
              type="button"
              aria-pressed={theme === 'light'}
              onClick={() => setTheme('light')}
            >
              Day
            </button>
          </div>
          <span className="visitor:hidden">{signOut}</span>
          <SignInLink className="site-sign-in hidden visitor:inline-flex">Sign in</SignInLink>
        </div>
      </div>
    </div>
  );
}
