'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useHealth } from './health';

/** A workout in progress and setting up have the whole screen, so the bars step aside. */
export function BarsUnlessBusy({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { session } = useHealth();
  if (session && pathname === '/health/train') return null;
  if (pathname === '/start' || pathname.startsWith('/start/')) return null;
  return children;
}
