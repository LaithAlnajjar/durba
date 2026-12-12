import type { ReactNode } from 'react';
import { FarRooftops, Lantern, Plant } from '@/shared/town';

const WIDTH = 1000;
const HEIGHT = 68;
const GROUND = 68;

/**
 * The edge of a street under a page's title: rooftops far off, a lamp post or some pots, and the
 * pavement. Anything given as children stands on the pavement at the right.
 */
export function Kerb({
  seed,
  lamp = false,
  plants = [],
  children,
}: {
  seed: number;
  lamp?: boolean;
  /** Where pots stand, in units from the left of a 1000-wide strip. */
  plants?: { x: number; kind?: 'bush' | 'flowers' | 'olive' }[];
  children?: ReactNode;
}) {
  return (
    <div className="kerb">
      <svg
        viewBox={`0 -24 ${WIDTH} ${HEIGHT + 24}`}
        preserveAspectRatio="xMinYMax slice"
        aria-hidden="true"
      >
        <FarRooftops width={WIDTH} ground={GROUND} height={46} seed={seed} near={false} />
        {lamp && <Post x={36} />}
        {plants.map(({ x, kind = 'bush' }) => (
          <Plant key={x} x={x} ground={GROUND} size={kind === 'olive' ? 0.75 : 1} kind={kind} />
        ))}
      </svg>
      {children && <div className="kerb-stands">{children}</div>}
    </div>
  );
}

/** A short lamp post. The lamps along the street are always lit, like the one on home. */
function Post({ x }: { x: number }) {
  const top = GROUND - 52;
  return (
    <g>
      <g className="night-only" fill="var(--read)">
        <ellipse cx={x + 18} cy={GROUND - 1} rx="46" ry="5" opacity="0.14" />
      </g>
      <path
        d={`M${x} ${GROUND}V${top}q0 -8 10 -8h8`}
        fill="none"
        stroke="var(--kerb-iron)"
        strokeWidth="3"
      />
      <rect x={x - 4} y={GROUND - 8} width="8" height="8" fill="var(--kerb-iron)" />
      <Lantern x={x + 18} y={top - 6} lit size={0.9} />
    </g>
  );
}
