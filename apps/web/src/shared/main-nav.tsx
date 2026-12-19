'use client';

import type { Module } from '@lt/shared';
import { BookOpen, CircleUser, HeartPulse, House, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useAccount, uses } from './account';
import { moduleOf } from './places';
import { useShownPath } from './shown-path';

const PLACES: { href: string; name: string; Icon: LucideIcon; module?: Module }[] = [
  { href: '/', name: 'Today', Icon: House },
  { href: '/train', name: 'Health', Icon: HeartPulse, module: 'health' },
  { href: '/prep', name: 'Prep', Icon: BookOpen, module: 'prep' },
  { href: '/you', name: 'You', Icon: CircleUser },
];

const isHere = (path: string, { href, module }: { href: string; module?: Module }) =>
  module ? moduleOf(path) === module : path === href;

/**
 * Durba's places, the same on every page: a tab bar on phones, the middle of the bar on wide screens.
 * A module you don't use is left out, unless you're on one of its pages.
 */
export function MainNav() {
  const pathname = useShownPath();
  const { me } = useAccount();
  const shown = PLACES.filter(
    (place) => !place.module || isHere(pathname, place) || uses(me?.setup, place.module),
  );
  return (
    <nav aria-label="Main" className="main-nav">
      {shown.map((place) => (
        <Link
          key={place.href}
          href={place.href}
          aria-current={isHere(pathname, place) ? 'page' : undefined}
        >
          <place.Icon size={22} strokeWidth={1.75} aria-hidden />
          {place.name}
        </Link>
      ))}
    </nav>
  );
}
