'use client';

import type { Module } from '@lt/shared';
import { BookOpen, ChevronDown, ChevronRight, CircleUser, HeartPulse } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { LogoMark } from './logo';
import { ROOM_COOKIE, ROOM_HOME } from './places';
import { usePreference } from './preferences';
import { useShownPath } from './shown-path';
import { SignInLink } from './sign-in-link';

const ROOMS: { room: Module; name: string; words: string; Icon: typeof BookOpen }[] = [
  { room: 'prep', name: 'Prep', words: 'The patterns behind coding interviews', Icon: BookOpen },
  { room: 'health', name: 'Health', words: 'Training, food and weight', Icon: HeartPulse },
];

/** Prep's places that don't fit in its bar. */
const MORE_IN_PREP = [
  { href: '/companies', name: 'Companies' },
  { href: '/design', name: 'System design' },
  { href: '/learn/patterns', name: 'Patterns' },
  { href: '/learn/glossary', name: 'Glossary' },
  { href: '/learn/notes', name: 'My notes', signedIn: true },
  { href: '/you#prep', name: 'Prep settings' },
];

/**
 * Durba's mark, and the room you're in beside it. It opens a menu to move between rooms, Prep's other
 * places, the theme, your account and signing out.
 */
export function RoomSwitcher({ room, signOut }: { room: Module | null; signOut?: ReactNode }) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [theme, setTheme] = usePreference('theme');
  const pathname = useShownPath();
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = openAt === pathname;
  const close = () => setOpenAt(null);
  const here = ROOMS.find((each) => each.room === room);

  useEffect(() => {
    if (!room) return;
    const secure = window.location.protocol === 'https:' ? '; secure' : '';
    // biome-ignore lint/suspicious/noDocumentCookie: one plain cookie the proxy reads; no need for the Cookie Store API
    document.cookie = `${ROOM_COOKIE}=${room}; path=/; max-age=31536000; samesite=lax${secure}`;
  }, [room]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenAt(null);
        trigger.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpenAt(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <div ref={container} className="room-switcher">
      <button
        ref={trigger}
        type="button"
        className="logo"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpenAt(open ? null : pathname)}
      >
        <LogoMark />
        Durba
        {here && <span className="room-name">{here.name}</span>}
        <ChevronDown size={18} aria-hidden className="room-chevron" />
      </button>
      <div id={id} className="room-menu" hidden={!open}>
        <nav aria-label="Rooms">
          <ul className="room-list">
            {ROOMS.map(({ room: each, name, words, Icon }) => (
              <li key={each}>
                <Link
                  href={ROOM_HOME[each]}
                  aria-current={each === room ? 'true' : undefined}
                  data-room={each}
                  onClick={close}
                >
                  <Icon size={22} strokeWidth={1.75} aria-hidden />
                  <span>
                    <b>{name}</b>
                    <span>{words}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {room === 'prep' && (
            <>
              <p className="room-menu-heading">More in Prep</p>
              <ul className="room-more">
                {MORE_IN_PREP.map(({ href, name, signedIn }) => (
                  <li key={href} className={signedIn ? 'visitor:hidden' : undefined}>
                    <Link
                      href={href}
                      aria-current={pathname.startsWith(href) ? 'page' : undefined}
                      onClick={close}
                    >
                      {name}
                      <ChevronRight size={18} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {room === 'health' && (
            <div className="visitor:hidden">
              <p className="room-menu-heading">More in Health</p>
              <ul className="room-more">
                <li>
                  <Link href="/you#health" onClick={close}>
                    Health settings
                    <ChevronRight size={18} aria-hidden />
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </nav>
        <div className="room-menu-foot">
          {/* biome-ignore lint/a11y/useSemanticElements: two toggle buttons read better than radios here */}
          <div role="group" aria-label="Theme" className="theme-choice">
            <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>
              Night
            </button>
            <button
              type="button"
              aria-pressed={theme === 'light'}
              onClick={() => setTheme('light')}
            >
              Day
            </button>
          </div>
          <Link href="/you" className="room-account visitor:hidden" onClick={close}>
            <CircleUser size={18} aria-hidden />
            Account
          </Link>
          <span className="visitor:hidden">{signOut}</span>
          <SignInLink className="room-account hidden visitor:inline-flex">Sign in</SignInLink>
        </div>
      </div>
    </div>
  );
}
