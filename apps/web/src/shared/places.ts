import type { Module } from '@lt/shared';

/** A room's places, in its own bar. `also` are paths that count as that place. */
export const ROOM_PLACES: Record<Module, { href: string; name: string; also?: string[] }[]> = {
  health: [
    { href: '/health', name: 'Today' },
    { href: '/health/train', name: 'Train' },
    { href: '/health/food', name: 'Food' },
    { href: '/health/trend', name: 'Trend' },
    { href: '/health/goal', name: 'Goal', also: ['/health/check-in'] },
  ],
  prep: [
    { href: '/prep', name: 'Home' },
    { href: '/learn', name: 'Guides', also: ['/design'] },
    { href: '/problems', name: 'Problems', also: ['/companies'] },
    { href: '/review', name: 'Review' },
    { href: '/roadmap', name: 'Roadmap' },
  ],
};

/** Each room's home: where the switcher and signing in take you. */
export const ROOM_HOME: Record<Module, string> = { health: '/health', prep: '/prep' };

const isUnder = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** Whether a place is where you are. A room's home counts only on itself, not on the pages under it. */
export const isPlace = (path: string, { href, also = [] }: { href: string; also?: string[] }) =>
  href === '/health' ? path === href : [href, ...also].some((each) => isUnder(path, each));

/** Which room a page belongs to. The home page, You and the sign-in pages belong to none. */
export function roomOf(path: string): Module | null {
  if (isUnder(path, '/health')) return 'health';
  if (ROOM_PLACES.prep.some((place) => isPlace(path, place))) return 'prep';
  return null;
}
