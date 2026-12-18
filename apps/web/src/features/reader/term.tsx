'use client';

import Link from 'next/link';
import { type ReactNode, useId, useState } from 'react';

/** A glossary word. What it means shows when you point at it, tap it or reach it with the keyboard. */
export function Term({
  meaning,
  href,
  children,
}: {
  meaning: string;
  href: string;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: it only closes what the button opened
    <span
      className="term"
      data-open={open || undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(event) => event.currentTarget.contains(event.relatedTarget) || setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen((current) => !current)}
      >
        {children}
      </button>
      <span id={id} role="status" hidden={!open}>
        {meaning} <Link href={href}>Read more</Link>
      </span>
    </span>
  );
}
