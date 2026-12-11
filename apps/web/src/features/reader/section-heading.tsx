'use client';

import type { ComponentProps } from 'react';
import { useSectionState } from './reading';

/** A main heading with its window: lit once read, brightest where you are. */
export function SectionHeading({ id, children, ...props }: ComponentProps<'h2'>) {
  const stateOf = useSectionState();
  return (
    <h2 id={id} {...props}>
      <svg
        viewBox="0 0 26 36"
        className="window-mark"
        data-state={id ? stateOf(id) : 'ahead'}
        aria-hidden="true"
      >
        <path d="M0 36V13a13 13 0 0 1 26 0v23z" fill="currentColor" />
        <path d="M13 36V0M0 18h26" strokeWidth="2.5" />
      </svg>
      <span>{children}</span>
    </h2>
  );
}
