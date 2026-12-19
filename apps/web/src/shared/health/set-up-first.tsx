'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { useAccount } from '@/shared/account';

/**
 * The first visit to Health, signed in, runs its setup. Visitors and pages still waiting for the
 * account are left alone, so a workout never waits on the network.
 */
export function SetUpFirst({ children }: { children: ReactNode }) {
  const { state, me } = useAccount();
  const pathname = usePathname();
  const router = useRouter();
  const needed =
    state === 'ready' && !me.setup.setUp.includes('health') && pathname !== '/health/setup';
  useEffect(() => {
    if (needed) router.replace('/health/setup');
  }, [needed, router]);
  return needed ? null : children;
}
