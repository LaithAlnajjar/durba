'use client';

import { Dumbbell, House, TrendingDown, Utensils } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useHealth } from './health';

const PLACES = [
  { href: '/', name: 'Today', Icon: House },
  { href: '/train', name: 'Train', Icon: Dumbbell },
  { href: '/food', name: 'Food', Icon: Utensils },
  { href: '/trend', name: 'Trend', Icon: TrendingDown },
];

/** Health's places: a tab bar at the bottom on phones, and links at the top on wide screens. */
export function HealthBar() {
  const pathname = usePathname();
  const { session } = useHealth();
  // A workout in progress has the whole screen.
  if (session && pathname === '/train') return null;
  return (
    <nav aria-label="Main" className="health-bar">
      {PLACES.map(({ href, name, Icon }) => (
        <Link key={href} href={href} aria-current={isHere(pathname, href) ? 'page' : undefined}>
          <Icon size={22} aria-hidden />
          {name}
        </Link>
      ))}
      <Link href="/prep" className="health-bar-wide">
        Prep
      </Link>
    </nav>
  );
}

/** `/food/recipes` is still Food. */
const isHere = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
