'use client';

import type { Module } from '@lt/shared';
import { Dumbbell, House, Target, TrendingDown, Utensils } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { isPlace, ROOM_PLACES } from './places';
import { useShownPath } from './shown-path';

const HEALTH_ICONS: Record<string, ReactNode> = {
  Today: <House size={22} strokeWidth={1.75} aria-hidden />,
  Train: <Dumbbell size={22} strokeWidth={1.75} aria-hidden />,
  Food: <Utensils size={22} strokeWidth={1.75} aria-hidden />,
  Trend: <TrendingDown size={22} strokeWidth={1.75} aria-hidden />,
  Goal: <Target size={22} strokeWidth={1.75} aria-hidden />,
};

/**
 * The places of the room you're in: a tab bar at the bottom on phones, the middle of the bar on wide
 * screens. Prep's tabs are windows, as everywhere in Darb; Health's are plain icons.
 */
export function RoomNav({ room }: { room: Module }) {
  const pathname = useShownPath();
  return (
    <nav aria-label={room === 'prep' ? 'Prep' : 'Health'} className="main-nav">
      {ROOM_PLACES[room].map((place) => (
        <Link
          key={place.href}
          href={place.href}
          aria-current={isPlace(pathname, place) ? 'page' : undefined}
        >
          {room === 'prep' ? <WindowIcon /> : HEALTH_ICONS[place.name]}
          {place.name}
        </Link>
      ))}
    </nav>
  );
}

/** A window for each of Prep's tabs. The one you're on is lit. */
function WindowIcon() {
  return (
    <svg viewBox="0 0 22 28" width="18" height="23" aria-hidden="true" className="nav-window">
      <path d="M2 27V17h18v10z" className="nav-window-light" />
      <path d="M2 27V12a9 9 0 0 1 18 0v15z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M11 3v24M2 17h18" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
