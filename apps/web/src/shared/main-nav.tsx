'use client';

import { BookOpen, CircleUser, HeartPulse, House, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { moduleOf } from './places';
import { useShownPath } from './shown-path';

const PLACES: { href: string; name: string; Icon: LucideIcon; here: (path: string) => boolean }[] =
  [
    { href: '/', name: 'Today', Icon: House, here: (path) => path === '/' },
    {
      href: '/train',
      name: 'Health',
      Icon: HeartPulse,
      here: (path) => moduleOf(path) === 'health',
    },
    { href: '/prep', name: 'Prep', Icon: BookOpen, here: (path) => moduleOf(path) === 'prep' },
    { href: '/you', name: 'You', Icon: CircleUser, here: (path) => path === '/you' },
  ];

/** Durba's four places, the same on every page: a tab bar on phones, the middle of the bar on wide screens. */
export function MainNav() {
  const pathname = useShownPath();
  return (
    <nav aria-label="Main" className="main-nav">
      {PLACES.map(({ href, name, Icon, here }) => (
        <Link key={href} href={href} aria-current={here(pathname) ? 'page' : undefined}>
          <Icon size={22} strokeWidth={1.75} aria-hidden />
          {name}
        </Link>
      ))}
    </nav>
  );
}
