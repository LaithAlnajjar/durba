'use client';

import type { CSSProperties } from 'react';
import { isRead } from '@/shared/progress/chapters';
import { useProgress } from '@/shared/progress/progress';
import { Lantern, Plant } from '@/shared/town';

const GROUND = 96;

/** The end of a guide's street: a lamp post that lights once the whole guide is read. */
export function LastLamp({
  topic,
  chapter,
  sections,
}: {
  topic: string;
  chapter: string;
  sections: string[];
}) {
  const { state, chapters } = useProgress();
  const lit = state === 'ready' && isRead({ topic, slug: chapter, sections }, chapters);
  const x = 170;
  return (
    <div className="last-lamp no-print" data-lit={lit || undefined}>
      <svg viewBox="0 0 340 96" aria-hidden="true">
        {lit && (
          <ellipse
            className="night-only"
            cx={x + 18}
            cy={GROUND - 1}
            rx="60"
            ry="6"
            fill="var(--read)"
            opacity="0.14"
          />
        )}
        <path
          d={`M${x} ${GROUND}V22q0 -9 11 -9h7`}
          fill="none"
          stroke="var(--kerb-iron)"
          strokeWidth="3"
        />
        <rect x={x - 5} y={GROUND - 10} width="10" height="10" fill="var(--kerb-iron)" />
        {/* Unlit glass stays dark in both themes, so only a read guide shows amber. */}
        <g style={lit ? undefined : ({ '--glass': 'var(--window-dark)' } as CSSProperties)}>
          <Lantern x={x + 18} y={16} lit={lit} size={1.1} />
        </g>
        <Plant x={x - 58} ground={GROUND} kind="flowers" seed={7} />
        <Plant x={x + 74} ground={GROUND} size={0.85} seed={12} />
      </svg>
    </div>
  );
}
