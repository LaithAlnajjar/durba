'use client';

import { type DesignKind, phases } from '@lt/content/design-interview';
import type { ReactNode } from 'react';
import { ClockPanel, useClock } from './clock-panel';
import { Scores } from './scorecard';

/** The clock, then the worked design, then your own scores for the same try. */
export function Attempt({
  slug,
  kind,
  children,
}: {
  slug: string;
  kind: DesignKind;
  /** The worked design. */
  children: ReactNode;
}) {
  const [clock, setClock] = useClock(slug);
  return (
    <>
      <section className="mt-14">
        <h2 className="mb-4 text-3xl">Your turn</h2>
        <ClockPanel plan={phases[kind]} clock={clock} onChange={setClock} />
      </section>
      {children}
      <section className="mt-14">
        <h2 className="mb-4 text-3xl">How did it go?</h2>
        <Scores slug={slug} kind={kind} clock={clock} onSaved={() => setClock(undefined)} />
      </section>
    </>
  );
}
