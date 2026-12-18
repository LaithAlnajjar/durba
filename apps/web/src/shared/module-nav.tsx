'use client';

import Link from 'next/link';
import { isPlace, MODULE_PLACES, moduleOf } from './places';
import { useShownPath } from './shown-path';

const NAMES = { health: 'Health', prep: 'Prep' };

/** The places of the module you're in, in a row under the bar. Nothing on Today and You. */
export function ModuleNav() {
  const pathname = useShownPath();
  const module = moduleOf(pathname);
  if (!module) return null;
  return (
    <nav aria-label={NAMES[module]} className="module-nav">
      {MODULE_PLACES[module].map((place) => (
        <Link
          key={place.href}
          href={place.href}
          aria-current={isPlace(pathname, place) ? 'page' : undefined}
        >
          {place.name}
        </Link>
      ))}
    </nav>
  );
}
