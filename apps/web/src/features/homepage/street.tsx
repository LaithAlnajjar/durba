import {
  ArchedWindow,
  Cornice,
  Door,
  FarRooftops,
  FlowerBox,
  Glow,
  Parapet,
  Plant,
  Railing,
  type RoofKind,
  RoofProp,
  StreetLamp,
  seeded,
  star,
  Vine,
} from '@/shared/town';

const WIDTH = 1440;
const GROUND = 500;
const HEIGHT = 560;

/**
 * The street under the headline: Prep's house and Health's gym side by side, the town behind them.
 * At night their windows are lit; by day the same street has shutters and a sun. Phones see the middle
 * of it, so the two buildings stay together in the centre.
 */
export function HomeStreet() {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="hp-street"
      role="img"
      aria-label="A street. On the left, Prep: a tall house with lit arched windows. Beside it, Health: a gym with a barbell in its window."
    >
      <Sky />
      <FarRooftops width={WIDTH} ground={GROUND} height={330} seed={31} near={false} />
      <FarRooftops width={WIDTH} ground={GROUND} height={250} seed={12} near />

      <Neighbour x={20} w={170} floors={3} wall="var(--wall-3)" seed={2} roof="line" />
      <Neighbour x={196} w={150} floors={2} wall="var(--wall-5)" seed={5} roof="dish" />
      <Neighbour x={1090} w={150} floors={2} wall="var(--wall-2)" seed={8} roof="dome" />
      <Neighbour x={1246} w={180} floors={3} wall="var(--wall-4)" seed={3} roof="tank" />

      <PrepHouse />
      <Gym />

      <rect x="0" y={GROUND} width={WIDTH} height={HEIGHT - GROUND} fill="var(--pavement)" />
      <rect x="0" y={GROUND} width={WIDTH} height="4" fill="var(--trim-dark)" />
      <path
        d={Array.from({ length: 30 }, (_, i) => `M${i * 50 + 20} ${GROUND + 30}h24`).join('')}
        stroke="var(--trim-dark)"
        strokeWidth="2"
        opacity="0.5"
      />
      <Board x={862} />
      <StreetLamp x={392} ground={GROUND} h={190} />
      <StreetLamp x={1062} ground={GROUND} h={190} />
      <Plant x={360} ground={GROUND} kind="olive" size={1.4} seed={4} />
      <Plant x={1240} ground={GROUND} kind="olive" size={1.2} seed={11} />
    </svg>
  );
}

/** Stars and the moon at night, the sun and a few clouds by day. */
function Sky() {
  const random = seeded(17);
  const stars = Array.from({ length: 46 }, () => [random() * WIDTH, random() * 230, random()]);
  return (
    <>
      <g className="night-only" fill="#e6ede4">
        {stars.map(([x = 0, y = 0, k = 0]) => (
          <circle
            key={`${Math.round(x)}-${Math.round(y)}`}
            cx={Math.round(x)}
            cy={Math.round(y)}
            r={k > 0.85 ? 1.6 : 1}
            opacity={0.25 + k * 0.45}
          />
        ))}
      </g>
      <g className="night-only">
        <Glow cx={1190} cy={96} r={80} strength={0.6} />
        <circle cx="1190" cy="96" r="24" fill="#e6ede4" />
        <circle cx="1200" cy="90" r="20.5" fill="var(--sky)" />
      </g>
      <g className="day-only">
        <circle cx="1190" cy="96" r="58" fill="#fff8dc" opacity="0.35" />
        <circle cx="1190" cy="96" r="30" fill="#fff4c9" />
        <Cloud x={250} y={88} />
        <Cloud x={760} y={56} scale={0.8} />
        <Cloud x={1330} y={150} scale={0.7} />
      </g>
    </>
  );
}

function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M-60 0a22 22 0 0 1 30-20a30 30 0 0 1 54-6a20 20 0 0 1 36 14a14 14 0 0 1 0 12z"
      fill="#ffffff"
      opacity="0.7"
    />
  );
}

/** A plainer house further along the street, so the two in the middle have neighbours. */
function Neighbour({
  x,
  w,
  floors,
  wall,
  seed,
  roof,
}: {
  x: number;
  w: number;
  floors: number;
  wall: string;
  seed: number;
  roof: RoofKind;
}) {
  const random = seeded(seed);
  const floor = 70;
  const top = GROUND - 40 - floors * floor;
  const columns = w > 160 ? 3 : 2;
  return (
    <g>
      <RoofProp kind={roof} x={x} w={w} top={top} wall={wall} seed={seed} />
      <rect x={x} y={top} width={w} height={GROUND - top} fill={wall} />
      <Cornice x={x + 3} y={top + 1} w={w - 6} />
      {Array.from({ length: floors }, (_, f) => {
        const sill = top + 84 + f * floor;
        return (
          <g key={sill}>
            {Array.from({ length: columns }, (_, c) => x + ((c + 0.5) * w) / columns - 12).map(
              (wx) => (
                <ArchedWindow
                  key={wx}
                  x={wx}
                  sill={sill}
                  w={24}
                  h={38}
                  lit={random() > 0.45}
                  wall={wall}
                />
              ),
            )}
            {f === floors - 1 && random() > 0.3 && (
              <FlowerBox x={x + w / 2 - 22} y={sill + 4} w={44} seed={seed + f} />
            )}
          </g>
        );
      })}
      <rect x={x} y={GROUND - 12} width={w} height="12" fill="var(--trim-dark)" />
    </g>
  );
}

/** Prep: the grandest house on the street, with a tiled frieze, a balcony and a studded door. */
function PrepHouse() {
  const x = 432;
  const w = 320;
  const top = 196;
  const wall = 'var(--wall-1)';
  const tiles = Array.from({ length: 12 }, (_, i) => x + 13.3 + i * 26.6);
  const columns = [x + 52, x + w / 2 - 20, x + w - 92];
  return (
    <g>
      <RoofProp kind="pergola" x={x + 8} w={170} top={top} wall={wall} seed={9} />
      <RoofProp kind="tank" x={x + 170} w={150} top={top} wall={wall} seed={4} />
      <rect x={x} y={top} width={w} height={GROUND - top} fill={wall} />
      <Cornice x={x} y={top + 2} w={w} />
      <rect x={x} y={top + 22} width={w} height="26" fill="var(--wall-shade)" />
      <path d={tiles.map((tx) => star(tx, top + 35, 8.5)).join('')} fill="var(--trim)" />
      <path
        d={tiles.map((tx) => `M${tx + 13.3} ${top + 22}v26`).join('')}
        stroke="var(--trim-dark)"
        strokeWidth="1"
      />

      {/* Upper floor: three tall windows behind an iron balcony. */}
      {columns.map((cx, i) => (
        <ArchedWindow key={cx} x={cx} sill={320} w={40} h={66} lit={i !== 2} wall={wall} />
      ))}
      <Railing x={x + 30} y={324} w={w - 60} h={20} />

      {/* Ground floor: a window each side of the door. */}
      <ArchedWindow x={x + 40} sill={440} w={40} h={58} lit wall={wall} />
      <FlowerBox x={x + 32} y={444} w={56} seed={5} />
      <ArchedWindow x={x + w - 80} sill={440} w={40} h={58} lit={false} wall={wall} />
      <FlowerBox x={x + w - 88} y={444} w={56} seed={8} />

      <PlaceSign x={x + w / 2} y={352} name="Prep" fill="var(--sign)" ink="var(--on-sign)" />

      <rect x={x} y={GROUND - 14} width={w} height="14" fill="var(--trim-dark)" />
      <Vine x={x + w / 2 - 50} ground={GROUND} w={100} h={118} seed={6} />
      <Door
        x={x + w / 2 - 36}
        ground={GROUND}
        w={72}
        h={108}
        colour="var(--wood)"
        lit
        lantern="both"
        inlay
      />
      <Plant x={x + 18} ground={GROUND - 4} kind="flowers" size={1.1} seed={3} />
      <Plant x={x + w - 16} ground={GROUND - 4} size={1} seed={7} />
    </g>
  );
}

/**
 * Health: a gym on the same street, plastered like its neighbours but in Health's own charcoal and
 * coral. A barbell waits in the big window, and the board outside says it's open late.
 */
function Gym() {
  const x = 794;
  const w = 268;
  const top = 262;
  const stripes = Array.from({ length: 10 }, (_, i) => x + 18 + i * 23.2);
  return (
    <g>
      <RoofProp kind="dish" x={x + 10} w={w - 20} top={top} wall="var(--gym-wall)" seed={13} />
      <rect x={x} y={top} width={w} height={GROUND - top} fill="var(--gym-wall)" />
      <Parapet x={x} y={top} w={w} />
      <rect x={x - 5} y={top} width={w + 10} height="8" fill="var(--gym-trim)" />
      <rect x={x} y={top + 8} width={w} height="5" fill="var(--gym-trim-dark)" />

      <PlaceSign
        x={x + w / 2}
        y={top + 34}
        name="Health"
        fill="var(--gym-coral)"
        ink="var(--gym-on-coral)"
      />

      {/* Upper floor: a row of square windows, lit coral from inside at night. */}
      {[0, 1, 2, 3].map((i) => {
        const wx = x + 22 + i * 60;
        return (
          <g key={wx}>
            <g className="night-only" fill="var(--gym-coral)">
              <rect x={wx - 10} y={top + 60} width="56" height="62" opacity="0.08" />
            </g>
            <rect x={wx - 4} y={top + 64} width="44" height="54" fill="var(--gym-trim)" />
            <rect
              x={wx}
              y={top + 68}
              width="36"
              height="46"
              fill={i === 2 ? 'var(--gym-dark)' : 'var(--gym-lit)'}
            />
            <path
              d={`M${wx + 18} ${top + 68}v46M${wx} ${top + 91}h36`}
              stroke="var(--gym-trim)"
              strokeWidth="2.5"
            />
            <rect x={wx - 6} y={top + 114} width="48" height="5" fill="var(--gym-trim-dark)" />
          </g>
        );
      })}

      {/* A striped awning over the big window. */}
      {stripes.map((sx, i) => (
        <path
          key={sx}
          d={`M${sx} 392h23.2l-2 22h-19.2z`}
          fill={i % 2 ? 'var(--gym-awning-light)' : 'var(--gym-coral)'}
        />
      ))}
      <path
        d={stripes.map((sx) => `M${sx} 414a11.6 6 0 0 0 23.2 0`).join('')}
        fill="var(--gym-coral)"
      />
      <rect x={x + 14} y={388} width={w - 28} height="5" fill="var(--gym-trim-dark)" />

      {/* The big window, and the barbell on its rack inside. */}
      <rect x={x + 22} y={420} width="160" height="66" fill="var(--gym-trim)" />
      <rect x={x + 26} y={424} width="152" height="62" fill="var(--gym-lit)" />
      <g className="night-only">
        <rect x={x + 26} y={424} width="152" height="62" fill="var(--gym-coral)" opacity="0.1" />
      </g>
      <path d={`M${x + 56} 486v-40M${x + 148} 486v-40`} stroke="var(--gym-iron)" strokeWidth="4" />
      <rect x={x + 40} y={448} width="124" height="5" rx="2" fill="var(--gym-bar)" />
      <rect x={x + 40} y={436} width="12" height="30" rx="2" fill="var(--gym-coral)" />
      <rect x={x + 53} y={440} width="8" height="22" rx="2" fill="var(--gym-coral)" />
      <rect x={x + 143} y={440} width="8" height="22" rx="2" fill="var(--gym-coral)" />
      <rect x={x + 152} y={436} width="12" height="30" rx="2" fill="var(--gym-coral)" />
      <path
        className="day-only"
        d={`M${x + 34} 480l30 -52M${x + 48} 480l30 -52M${x + 120} 480l26 -48`}
        stroke="#ffffff"
        strokeWidth="3"
        opacity="0.45"
      />
      <path
        d={`M${x + 104} 424v62`}
        stroke="var(--gym-trim)"
        strokeWidth="3"
        className="day-only"
      />

      <rect x={x} y={GROUND - 12} width={w} height="12" fill="var(--gym-trim-dark)" />
      <Door x={x + 196} ground={GROUND} w={52} h={86} colour="var(--gym-door)" lit />
      <Plant x={x + 10} ground={GROUND} kind="bush" size={1} seed={21} />
    </g>
  );
}

/** An A-frame board on the pavement outside the gym. */
function Board({ x }: { x: number }) {
  return (
    <g>
      <path
        d={`M${x + 6} ${GROUND + 40}l10 -52M${x + 66} ${GROUND + 40}l-10 -52`}
        stroke="var(--gym-iron)"
        strokeWidth="3"
      />
      <rect x={x + 10} y={GROUND - 12} width="52" height="44" rx="2" fill="var(--gym-board)" />
      <rect
        x={x + 10}
        y={GROUND - 30}
        width="52"
        height="44"
        rx="2"
        fill="none"
        stroke="var(--wood)"
        strokeWidth="3"
      />
      <text x={x + 36} y={GROUND + 6} textAnchor="middle" className="hp-board">
        OPEN
      </text>
      <text x={x + 36} y={GROUND + 23} textAnchor="middle" className="hp-board">
        LATE
      </text>
    </g>
  );
}

/** An enamel sign naming the place, like the street signs in Prep. */
function PlaceSign({
  x,
  y,
  name,
  fill,
  ink,
}: {
  x: number;
  y: number;
  name: string;
  fill: string;
  ink: string;
}) {
  const w = name.length * 15 + 34;
  return (
    <g>
      <rect x={x - w / 2} y={y - 17} width={w} height="34" rx="3" fill={fill} />
      <rect
        x={x - w / 2 + 3}
        y={y - 14}
        width={w - 6}
        height="28"
        rx="2"
        fill="none"
        stroke={ink}
        strokeWidth="1.6"
      />
      <text x={x} y={y + 8} textAnchor="middle" fill={ink} className="hp-sign">
        {name.toUpperCase()}
      </text>
    </g>
  );
}
