'use client';

import type { CSSProperties, ReactNode } from 'react';
import { PageSwitch } from '@/shared/page-switch';
import { useProgress } from '@/shared/progress/progress';
import { ArchedWindow, Cornice, Door, Lantern, Plant, RoofProp } from '@/shared/town';

type Here = '/problems' | '/companies' | '/problems/random';

/**
 * The title shared by the ways to pick a problem, standing on a pavement with a small building
 * beside it: the practice shop for the lists, a row of offices for the companies, and a
 * door with a lantern for random order.
 */
export function ProblemsHead({ here }: { here: Here }) {
  return (
    <>
      <div className="problems-head">
        <h1 className="text-6xl font-bold">Problems</h1>
        <div className="problems-plot" aria-hidden>
          {here === '/problems' && <Shop />}
          {here === '/companies' && <Offices />}
          {here === '/problems/random' && <LanternDoor />}
        </div>
      </div>
      <PageSwitch of="problems" here={here} />
    </>
  );
}

/** The practice shop from home. Its windows light once you have solved something. */
function Shop() {
  const { problems } = useProgress();
  const lit = [...problems.values()].some((p) => p.status === 'solved');
  const wall = 'var(--wall-4)';
  const stripes = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg viewBox="0 0 170 100" aria-hidden="true">
      <RoofProp kind="tank" x={20} w={130} top={20} wall={wall} seed={8} />
      <path d="M20 20h130v80H20z" fill={wall} />
      <Cornice x={20} y={22} w={130} />
      {[0, 1].map((c) => (
        <ArchedWindow key={c} x={48 + c * 52} sill={56} w={22} h={28} lit={lit} wall={wall} />
      ))}
      {stripes.map((i) => (
        <path
          key={i}
          d={`M${24 + i * 17.4} 64h17.4l-1.6 12h-14.2z`}
          fill={i % 2 ? 'var(--wall-1)' : 'var(--wood)'}
        />
      ))}
      <rect x="30" y="78" width="110" height="16" fill="var(--window-dark)" />
      <rect x="20" y="94" width="130" height="6" fill="var(--trim-dark)" />
      <Plant x={158} ground={100} size={0.75} seed={9} />
    </svg>
  );
}

/** Three narrow offices, one for each company you might visit. */
function Offices() {
  const houses = [
    { x: 6, w: 48, top: 30, wall: 'var(--wall-2)', door: '#4f78b5' },
    { x: 56, w: 54, top: 12, wall: 'var(--wall-5)', door: '#b0573d' },
    { x: 112, w: 46, top: 38, wall: 'var(--wall-1)', door: '#2f9184' },
  ];
  return (
    <svg viewBox="0 0 170 100" aria-hidden="true">
      {houses.map(({ x, w, top, wall, door }, i) => (
        <g key={x}>
          <path d={`M${x} ${top}h${w}V100H${x}z`} fill={wall} />
          <Cornice x={x} y={top + 2} w={w} />
          {Array.from({ length: Math.floor((62 - top) / 22) + 1 }, (_, row) => (
            <ArchedWindow
              // biome-ignore lint/suspicious/noArrayIndexKey: rows of one facade, always in order
              key={row}
              x={x + w / 2 - 7}
              sill={top + 30 + row * 22}
              w={14}
              h={18}
              lit={false}
              wall={wall}
            />
          ))}
          <Door x={x + w / 2 - 9} ground={100} w={18} h={26} colour={door} lit={false} />
          {i === 1 && <Plant x={x + 8} ground={100} size={0.6} kind="flowers" seed={4} />}
        </g>
      ))}
    </svg>
  );
}

/** A door with a lantern beside it, lit once you have solved a problem in random order. */
function LanternDoor() {
  const { runs } = useProgress();
  const lit = runs.some((r) => r.remaining.length < r.total);
  const wall = 'var(--wall-3)';
  return (
    <svg viewBox="0 0 170 100" aria-hidden="true">
      <path d="M40 18h96v82H40z" fill={wall} />
      <Cornice x={40} y={20} w={96} />
      <ArchedWindow x={78} sill={44} w={20} h={20} lit={lit} wall={wall} />
      <rect x="40" y="94" width="96" height="6" fill="var(--trim-dark)" />
      <Door x={72} ground={100} w={32} h={46} colour="#2f9184" lit={lit} />
      <Lantern x={120} y={54} lit={lit} size={1.2} />
      <Plant x={52} ground={100} size={0.7} kind="flowers" seed={6} />
    </svg>
  );
}

/** A small window that fills from the sill as you solve, as on the roadmap. */
export function FillWindow({ share }: { share: number }) {
  return (
    <span
      className="fill-window visitor:hidden"
      style={{ '--lit': `${Math.round(share * 100)}%` } as CSSProperties}
      aria-hidden
    />
  );
}

/** A potted plant beside an empty state, so it reads as a quiet street rather than an error. */
export function WithPlant({ children }: { children: ReactNode }) {
  return (
    <div className="with-plant">
      <svg viewBox="0 0 30 40" aria-hidden>
        <Plant x={15} ground={40} size={1.2} kind="flowers" seed={12} />
      </svg>
      <div>{children}</div>
    </div>
  );
}

/** A lantern for every hint, lit as you take it. */
export function HintLanterns({ shown, total }: { shown: number; total: number }) {
  return (
    <svg viewBox={`0 0 ${total * 18} 30`} className="hint-lanterns" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: one lantern per hint, always in order
        <Lantern key={i} x={i * 18 + 11} y={8} lit={i < shown} size={0.85} />
      ))}
    </svg>
  );
}
