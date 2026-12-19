import type { Module } from '@lt/shared';
import { CircleUser } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { RoomNav } from './main-nav';
import { RoomSwitcher } from './room-switcher';
import { SignInLink } from './sign-in-link';
import { ThemeToggle } from './theme-toggle';

/**
 * The bar at the top of every page, in the colours of the room you're in. The mark opens the room
 * switcher; the room's own places sit in the middle (at the bottom on phones). Pages outside a room
 * (the home page, your account) have only the mark and the actions. Search and signing out come from
 * features, so the layout passes them in.
 */
export function SiteHeader({
  room,
  search,
  signOut,
}: {
  room: Module | null;
  search?: ReactNode;
  signOut?: ReactNode;
}) {
  return (
    <header className="site-header" data-room={room ?? undefined}>
      <div className="site-bar">
        <RoomSwitcher room={room} signOut={signOut} />
        {room && <RoomNav room={room} />}
        <div className="site-actions">
          {search}
          <span className="site-wide">
            <ThemeToggle />
          </span>
          <Link
            href="/you"
            className="icon-button visitor:hidden"
            aria-label="Account"
            title="Account"
          >
            <CircleUser size={20} aria-hidden />
          </Link>
          <SignInLink className="site-sign-in hidden visitor:inline-flex">Sign in</SignInLink>
        </div>
      </div>
    </header>
  );
}
