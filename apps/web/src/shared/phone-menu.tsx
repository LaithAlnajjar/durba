'use client';

import { ChevronRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { usePreference } from './preferences';
import { useShownPath } from './shown-path';
import { SignInLink } from './sign-in-link';

const MORE = [
  { href: '/roadmap', name: 'Roadmap' },
  { href: '/companies', name: 'Companies' },
  { href: '/design', name: 'System design' },
  { href: '/learn/patterns', name: 'Patterns' },
  { href: '/learn/glossary', name: 'Glossary' },
  { href: '/learn/notes', name: 'My notes', signedIn: true },
];

/** On phones: the places that don't fit in the tab bar, the theme, and signing out. */
export function PhoneMenu({ signOut }: { signOut: ReactNode }) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [theme, setTheme] = usePreference('theme');
  const pathname = useShownPath();
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = openAt === pathname;
  const close = () => setOpenAt(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenAt(null);
        trigger.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpenAt(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <div ref={container} className="phone-menu">
      <button
        ref={trigger}
        type="button"
        className="icon-button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? 'Close menu' : 'Menu'}
        onClick={() => setOpenAt(open ? null : pathname)}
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
                  onClick={close}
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
