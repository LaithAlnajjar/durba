'use client';

import { usePathname } from 'next/navigation';

/**
 * The path in the address bar. Visitors at `/` are shown `/welcome` (see `proxy.ts`): the server
 * renders it as `/welcome` while the browser reads `/`, so both are named `/` here, and the header
 * renders the same on each side.
 */
export function useShownPath(): string {
  const pathname = usePathname();
  return pathname === '/welcome' ? '/' : pathname;
}
