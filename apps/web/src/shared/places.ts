import type { Module } from '@lt/shared';

/** A module's own places, in the row under the bar. `also` are paths that count as that place. */
export const MODULE_PLACES: Record<Module, { href: string; name: string; also?: string[] }[]> = {
  health: [
    { href: '/train', name: 'Train' },
    { href: '/food', name: 'Food' },
    { href: '/trend', name: 'Trend' },
    { href: '/goal', name: 'Goal', also: ['/check-in'] },
  ],
  prep: [
    { href: '/prep', name: 'Overview' },
    { href: '/learn', name: 'Guides', also: ['/design'] },
    { href: '/problems', name: 'Problems', also: ['/companies'] },
    { href: '/review', name: 'Review' },
    { href: '/roadmap', name: 'Roadmap' },
  ],
};

const isUnder = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** Whether a place's row entry is where you are. */
export const isPlace = (path: string, { href, also = [] }: { href: string; also?: string[] }) =>
  [href, ...also].some((each) => isUnder(path, each));

/** Which module a page belongs to. Today, You and the sign-in pages belong to none. */
export function moduleOf(path: string): Module | null {
  for (const module of ['health', 'prep'] as const) {
    if (MODULE_PLACES[module].some((place) => isPlace(path, place))) return module;
  }
  return null;
}
