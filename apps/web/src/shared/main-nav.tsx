'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PLACES = [
  { href: '/', name: 'Today' },
  { href: '/review', name: 'Review' },
  { href: '/roadmap', name: 'Roadmap' },
  { href: '/learn', name: 'Guides', also: '/design' },
  { href: '/problems', name: 'Problems', also: '/companies' },
];

/** In the header on wide screens, and within reach of a thumb at the bottom on phones. */
export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="main-nav">
      {PLACES.map(({ href, name, also }) => {
        const here =
          href === '/'
            ? pathname === '/'
            : pathname.startsWith(href) || (also !== undefined && pathname.startsWith(also));
        return (
          <Link
            key={href}
            href={href}
            aria-current={here ? 'page' : undefined}
            className={href === '/' ? 'visitor:hidden' : undefined}
          >
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
