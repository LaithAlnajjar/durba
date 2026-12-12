import { arch, Cornice, Parapet, Plant, StreetLamp } from '@/shared/town';

const W = 360;
const GROUND = 196;

/**
 * The end of a street: a blank wall where it stops, with its old doorway bricked up, a lamp, a pot
 * and a signpost pointing back home.
 */
export function DeadEnd() {
  const wall = 'var(--wall-4)';
  return (
    <svg viewBox={`0 0 ${W} 222`} className="block w-full overflow-visible" aria-hidden="true">
      <Parapet x={70} y={72} w={220} />
      <path d={`M70 72h220v${GROUND - 72}H70z`} fill={wall} />
      <Cornice x={70} y={74} w={220} />
      <path d={arch(150, GROUND - 5, 60, 84)} fill="var(--trim)" />
      <path d={arch(156, GROUND - 5, 48, 78)} fill="var(--wall-shade)" />
      <path d={bricks(156, GROUND - 5, 48, 78)} stroke="var(--trim)" strokeWidth="1.4" />
      <rect x="66" y={GROUND - 12} width="228" height="12" fill="var(--trim-dark)" />

      <StreetLamp x={36} ground={GROUND} h={120} />
      <Plant x={262} ground={GROUND} kind="olive" size={1.05} seed={6} />
      <Plant x={232} ground={GROUND} kind="flowers" size={0.9} seed={3} />

      <path d={`M120 ${GROUND}V104`} stroke="var(--iron)" strokeWidth="3.5" />
      <path d="M150 108H100l-11 12 11 12h50z" fill="var(--sign)" />
      <path
        d="M147 111h-45.5l-8.2 9 8.2 9H147z"
        fill="none"
        stroke="var(--on-sign)"
        strokeWidth="1.6"
      />
      <text
        x="123"
        y="125.5"
        textAnchor="middle"
        fill="var(--on-sign)"
        fontFamily="var(--font-display)"
        fontSize="14"
        fontWeight="700"
      >
        Home
      </text>

      <rect x="0" y={GROUND} width={W} height="26" fill="var(--pavement)" />
      <path
        d={Array.from({ length: 9 }, (_, i) => `M${20 + i * 40} ${GROUND + 6}v14`).join('')}
        stroke="var(--wall-shade)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Courses of bricks across a bricked-up arch. */
function bricks(x: number, sill: number, w: number, h: number): string {
  let d = '';
  let row = 0;
  for (let y = sill - 9; y > sill - h + w / 2; y -= 9, row++) {
    d += `M${x} ${y}h${w}`;
    for (let bx = x + (row % 2 ? 8 : 16); bx < x + w; bx += 16) d += `M${bx} ${y}v9`;
  }
  return d;
}
