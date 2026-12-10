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

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="house"
      aria-hidden="true"
    >
      <Roof kind={pick(ROOFS, i)} top={top} wall={wall} />
      <path d={`M0 ${top}h${WIDTH}v${height}H0z`} fill={wall} />
      <path d={`M0 ${top}h${WIDTH}v9H0z`} fill="var(--wall-shade)" />
      {Array.from({ length: floors }, (_, floor) => {
        const sill = HEIGHT - GROUND_FLOOR - 12 - floor * FLOOR;
        return (
          <g key={sill}>
            {[0, 1, 2].map((column) => {
              const x = Math.round(((column + 0.5) * WIDTH) / 3 - 14);
              const lit = state === 'read' && (floor * 3 + column + i) % 5 !== 4;
              return (
                <g key={column}>
                  <path
                    className="pane"
                    d={`M${x} ${sill}v-32a14 14 0 0 1 28 0v32z`}
                    fill={lit ? 'var(--read)' : 'var(--window-dark)'}
                  />
                  <path
                    d={`M${x + 14} ${sill}v-45M${x} ${sill - 24}h28`}
                    stroke={wall}
                    strokeWidth="2.5"
                  />
                </g>
              );
            })}
            {(floor + i) % 2 === 0 ? (
              <path d={`M15 ${sill + 1}h160v5H15z`} fill="var(--wall-shade)" />
            ) : (
              <path d={railing(sill)} stroke="var(--railing)" strokeWidth="2" fill="none" />
            )}
          </g>
        );
      })}
      <path d="M52 440v-66a33 33 0 0 1 66 0v66z" fill="var(--wall-shade)" />
      <path className="door" d="M57 440v-64a28 28 0 0 1 56 0v64z" fill={doorFill} />
      <path
        d="M85 440v-92M64 430v-44h14v44zM92 430v-44h14v44z"
        fill="none"
        stroke="rgb(0 0 0 / 0.28)"
        strokeWidth="2"
      />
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

function Roof({ kind, top, wall }: { kind: (typeof ROOFS)[number]; top: number; wall: string }) {
  switch (kind) {
    case 'tank':
      return (
        <path
          d={`M120 ${top - 34}h36v24h-36zM124 ${top - 10}v12M152 ${top - 10}v12`}
          fill={wall}
          stroke={wall}
          strokeWidth="4"
        />
      );
    case 'dish':
      return (
        <>
          <circle cx="53" cy={top - 24} r="13" fill={wall} />
          <path d={`M57 ${top}v-20`} stroke={wall} strokeWidth="4" />
        </>
      );
    case 'dome':
      return (
        <path
          d={`M42 ${top + 1}a53 49 0 0 1 106 0zM95 ${top - 49}v-14`}
          fill={wall}
          stroke={wall}
          strokeWidth="4"
        />
      );
    case 'line':
      return (
        <>
          <path
            d={`M14 ${top - 30}Q95 ${top - 16} 176 ${top - 30}M14 ${top}v-34M176 ${top}v-34`}
            fill="none"
            stroke={wall}
            strokeWidth="3"
          />
          <path
            d={`M44 ${top - 25}h20v18h-20zM72 ${top - 22}h14v15h-14zM100 ${top - 22}h24v14h-24z`}
            fill={wall}
          />
        </>
      );
    case 'plain':
      return null;
  }
}

function railing(sill: number): string {
  const posts = Array.from({ length: 19 }, (_, n) => `M${14 + n * 9} ${sill - 13}v15`);
  return `M14 ${sill - 13}h162M14 ${sill + 2}h162${posts.join('')}`;
}

function pick<T>(list: readonly T[], i: number): T {
  return list[i % list.length] as T;
}
