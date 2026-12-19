import {
  ArchedWindow,
  Cornice,
  Door,
  FlowerBox,
  Lantern,
  Plant,
  RoofProp,
  StreetLamp,
  Vine,
} from '@/shared/town';

const WALL = 'var(--wall-3)';

/**
 * Your own house on the street. A window upstairs for each room, lit once you use it: Prep on the
 * left, Health on the right. Signed in, the door is lit, your initial is on the plaque and the key
 * hangs by the door.
 */
export function YourHouse({
  initial,
  prep,
  health,
}: {
  /** The first letter of your email, or undefined when nobody is signed in. */
  initial: string | undefined;
  prep: boolean;
  health: boolean;
}) {
  const home = initial !== undefined;
  return (
    <svg viewBox="0 50 400 270" className="you-house" aria-hidden="true">
      <g className="night-only">
        <path d="M44 70a20 20 0 1 0 14 34a16 16 0 1 1 -14 -34z" fill="var(--heading)" />
      </g>
      <StreetLamp x={350} ground={320} h={150} />

      <RoofProp kind="pergola" x={84} w={232} top={92} wall={WALL} seed={5} />
      <path d="M84 92h232v228H84z" fill={WALL} />
      <Cornice x={84} y={94} w={232} />

      <ArchedWindow x={118} sill={196} w={50} h={70} lit={prep} wall={WALL} />
      <ArchedWindow x={232} sill={196} w={50} h={70} lit={health} wall={WALL} />
      <FlowerBox x={115} y={201} w={56} seed={3} />
      <FlowerBox x={229} y={201} w={56} seed={8} />

      <rect x="84" y="306" width="232" height="14" fill="var(--trim-dark)" />
      <Door x={170} ground={320} w={60} h={92} colour="#2f9184" lit={home} inlay />
      <Lantern x={150} y={246} lit={home} />
      <Lantern x={250} y={246} lit={home} />
      {home && <Key x={274} y={252} />}
      {initial && <Plaque x={266} y={214} initial={initial} />}

      <Vine x={96} ground={314} w={62} h={180} seed={6} />
      <Plant x={52} ground={320} kind="olive" size={1.15} seed={2} />
      <Plant x={300} ground={316} kind="flowers" seed={9} />
    </svg>
  );
}

/** The house's number plaque, with your initial on it. */
function Plaque({ x, y, initial }: { x: number; y: number; initial: string }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="34"
        height="28"
        rx="2"
        fill="var(--sign)"
        stroke="var(--on-sign)"
        strokeWidth="2"
      />
      <text
        x={x + 17}
        y={y + 21}
        textAnchor="middle"
        fill="var(--on-sign)"
        fontFamily="var(--font-display)"
        fontSize="20"
        fontWeight="700"
      >
        {initial}
      </text>
    </g>
  );
}

/** Your key, hanging on a nail by the door. */
function Key({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke="var(--lamp)" strokeWidth="2.4" strokeLinecap="round">
      <circle cx={x} cy={y - 4} r="1.6" fill="var(--iron)" stroke="none" />
      <circle cx={x} cy={y + 5} r="5" />
      <path d={`M${x} ${y + 10}v20M${x} ${y + 24}h5M${x} ${y + 29}h4`} />
    </g>
  );
}
