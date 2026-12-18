import type { CSSProperties, ReactNode } from 'react';
import { Plant } from './town';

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
export function WithPlant({
  seed = 12,
  kind = 'flowers',
  children,
}: {
  seed?: number;
  kind?: 'bush' | 'flowers' | 'olive';
  children: ReactNode;
}) {
  return (
    <div className="with-plant">
      <svg viewBox="0 0 30 40" aria-hidden>
        <Plant x={15} ground={40} size={1.2} kind={kind} seed={seed} />
      </svg>
      <div>{children}</div>
    </div>
  );
}
