import {
  ArchedWindow,
  Cornice,
  Door,
  FlowerBox,
  Parapet,
  Plant,
  Railing,
  RoofProp,
  seeded,
} from './town';

const WIDTH = 190;
const HEIGHT = 440;
const GROUND_FLOOR = 118;
const FLOOR = 78;

const ROOFS = ['plain', 'tank', 'plain', 'dish', 'line', 'dome', 'tank'] as const;
const DOORS = ['#2f9184', '#b0573d', '#c28c3c', '#4f78b5', '#7c9650'];
const LOW = [212, 224, 220, 238];
const TALL = [322, 372, 296, 346];

/** Every street is built from this kit, so a new guide never needs new artwork. */
export function House({
  number,
  low,
  state,
  plaque = true,
}: {
  number: number;
  /** Low houses leave room for the title above them. */
  low: boolean;
  state: 'read' | 'here' | 'ahead';
  plaque?: boolean;
}) {
  const i = number - 1;
  const height = pick(low ? LOW : TALL, i);
  const top = HEIGHT - height;
  const wall = `var(--wall-${(i % 5) + 1})`;
  const floors = Math.floor((height - GROUND_FLOOR - 14) / FLOOR);
  const doorFill = state === 'here' ? 'var(--door-here)' : pick(DOORS, i);
  const roof = pick(ROOFS, i);
  const read = state === 'read';

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="house"
      aria-hidden="true"
    >
      <RoofProp kind={roof} x={0} w={WIDTH} top={top} wall={wall} seed={number * 7} />
      <path d={`M0 ${top}h${WIDTH}v${height}H0z`} fill={wall} />
      {roof === 'plain' && <Parapet x={0} y={top} w={WIDTH} />}
      <Speckle top={top} height={height} seed={number} />
      <Cornice x={0} y={top + 2} w={WIDTH} />
      {Array.from({ length: floors }, (_, floor) => {
        const sill = HEIGHT - GROUND_FLOOR - 12 - floor * FLOOR;
        return (
          <g key={sill}>
            {[0, 1, 2].map((column) => {
              const x = Math.round(((column + 0.5) * WIDTH) / 3 - 14);
              const lit = read && (floor * 3 + column + i) % 5 !== 4;
              return (
                <ArchedWindow key={column} x={x} sill={sill} w={28} h={45} lit={lit} wall={wall} />
              );
            })}
            {(floor + i) % 2 === 0 ? (
              <FlowerBox x={WIDTH / 2 - 21} y={sill + 5} w={42} seed={number * 11 + floor} />
            ) : (
              <Railing x={14} y={sill + 3} w={162} h={14} />
            )}
          </g>
        );
      })}
      <rect x="0" y={HEIGHT - 14} width={WIDTH} height="14" fill="var(--trim-dark)" />
      <Door
        x={57}
        ground={HEIGHT}
        w={56}
        h={92}
        colour={doorFill}
        lit={read}
        lantern={i % 2 === 0 ? 'left' : undefined}
        className="door"
      />
      {i % 2 === 1 && <Plant x={26} ground={HEIGHT - 5} size={1.1} kind="flowers" seed={number} />}
      {plaque && (
        <>
          <rect
            x="131"
            y="348"
            width="38"
            height="28"
            rx="2"
            fill="var(--sign)"
            stroke="var(--on-sign)"
            strokeWidth="2"
          />
          <text
            x="150"
            y="370"
            textAnchor="middle"
            fill="var(--on-sign)"
            fontFamily="var(--font-display)"
            fontSize="22"
            fontWeight="700"
          >
            {number}
          </text>
        </>
      )}
    </svg>
  );
}

/** A few specks in the plaster. */
function Speckle({ top, height, seed }: { top: number; height: number; seed: number }) {
  const random = seeded(seed);
  const specks = Array.from({ length: Math.round((WIDTH * height) / 900) }, () => [
    Math.round(random() * WIDTH),
    Math.round(top + random() * height),
  ]);
  return (
    <path d={specks.map(([x, y]) => `M${x} ${y}h1.5v1.5h-1.5z`).join('')} fill="var(--speck)" />
  );
}

function pick<T>(list: readonly T[], i: number): T {
  return list[i % list.length] as T;
}
