'use client';

import Link from 'next/link';
import { localDate } from '@/shared/health/fasting-rules';
import { dayTotal } from '@/shared/health/food-rules';
import { useHealth } from '@/shared/health/health';

/** The food log. For now only today's total: the log itself comes with Add food. */
export function Food() {
  const { state, log } = useHealth();
  const today = localDate(new Date());
  return (
    <main id="main" className="flex flex-col gap-4" aria-busy={state === 'loading'}>
      <header className="health-top">
        <h1>Food</h1>
      </header>
      {state === 'ready' && (
        <p className="health-note" suppressHydrationWarning>
          {dayTotal(log.foodEntries, today).kcal} kcal today.{' '}
          <Link href="/" className="health-text">
            Back to Today
          </Link>
        </p>
      )}
    </main>
  );
}
