'use client';

import Link from 'next/link';
import { useShownPath } from './shown-path';

/** Today and Prep only mean something once you're signed in. Roadmap is in the menu on phones. */
const PLACES = [
  { href: '/', name: 'Today', signedIn: true },
  { href: '/prep', name: 'Prep', signedIn: true },
  { href: '/review', name: 'Review' },
  { href: '/roadmap', name: 'Roadmap', wide: true },
  { href: '/learn', name: 'Guides', also: '/design' },
  { href: '/problems', name: 'Problems', also: '/companies' },
];

/** In the middle of the bar on wide screens, and a tab bar at the bottom on narrower ones. */
export function MainNav() {
  const pathname = useShownPath();
  return (
    <nav aria-label="Main" className="main-nav">
      {PLACES.map(({ href, name, also, signedIn, wide }) => {
        const here =
          href === '/'
            ? pathname === '/'
            : pathname.startsWith(href) || (also !== undefined && pathname.startsWith(also));
        return (
          <Link
            key={href}
            href={href}
            aria-current={here ? 'page' : undefined}
            className={
              [signedIn && 'visitor:hidden', wide && 'nav-wide'].filter(Boolean).join(' ') ||
              undefined
            }
          >
            <WindowIcon />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

/** A window for each tab. The one you're on is lit. */
function WindowIcon() {
  return (
    <svg viewBox="0 0 22 28" aria-hidden="true">
      <path d="M2 27V12a9 9 0 0 1 18 0v15z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M11 3v24M2 17h18" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
