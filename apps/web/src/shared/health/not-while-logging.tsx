'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useHealth } from './health';

/** A workout in progress has the whole screen, so the bars step aside. */
export function NotWhileLogging({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { session } = useHealth();
  if (session && pathname === '/train') return null;
  return children;
}
