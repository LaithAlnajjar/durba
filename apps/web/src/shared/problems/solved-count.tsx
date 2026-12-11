'use client';

import { useProgress } from '@/shared/progress/progress';

/** "3 of 12 solved", or just "12 problems" for a visitor. */
export function SolvedCount({ solved, total }: { solved: number; total: number }) {
  if (useProgress().state !== 'visitor') return `${solved} of ${total} solved`;
  return total === 1 ? '1 problem' : `${total} problems`;
}
