'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useProgress } from '@/shared/progress/progress';
import { ArchedWindow, Cornice, Door, Lantern, Plant, RoofProp } from '@/shared/town';

const WALL = 'var(--wall-5)';

/**
 * The company's office: a window for each sixth of the problems it asked, lit as you solve them,
 * with its lantern lit once you've solved them all.
 */
export function CompanyHouse({ asked }: { asked: string[] }) {
  const { problems } = useProgress();
  const solved = asked.filter((slug) => problems.get(slug)?.status === 'solved').length;
  const lit = asked.length ? Math.floor((solved / asked.length) * 6) : 0;
  const done = asked.length > 0 && solved === asked.length;
  return (
    <svg viewBox="0 0 120 112" className="company-house" aria-hidden>
      <RoofProp kind="dish" x={14} w={92} top={16} wall={WALL} seed={5} />
      <path d="M14 16h92v96H14z" fill={WALL} />
      <Cornice x={14} y={18} w={92} />
      {Array.from({ length: 6 }, (_, i) => (
        <ArchedWindow
          // biome-ignore lint/suspicious/noArrayIndexKey: six windows, always in order
          key={i}
          x={26 + (i % 3) * 26}
          sill={48 + Math.floor(i / 3) * 28}
          w={16}
          h={20}
          lit={i < lit}
          wall={WALL}
        />
      ))}
      <rect x="14" y="106" width="92" height="6" fill="var(--trim-dark)" />
      <Door x={50} ground={112} w={20} h={24} colour="#4f78b5" lit={done} />
      <Lantern x={82} y={86} lit={done} size={0.7} />
    </svg>
  );
}

/** A small window that fills from the sill as you solve, as on the roadmap. */
export function FillWindow({ share }: { share: number }) {
  return (
    <span
      className="company-window visitor:hidden"
      style={{ '--lit': `${Math.round(share * 100)}%` } as CSSProperties}
      aria-hidden
    />
  );
}

/** A potted plant beside an empty state. */
export function WithPlant({ children }: { children: ReactNode }) {
  return (
    <div className="company-empty">
      <svg viewBox="0 0 30 40" aria-hidden>
        <Plant x={15} ground={40} size={1.2} seed={7} />
      </svg>
      <div>{children}</div>
    </div>
  );
}
