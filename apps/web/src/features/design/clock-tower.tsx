import type { Phase } from '@lt/content/design-interview';
import { Cornice, RoofProp } from '@/shared/town';

const CX = 50;
const CY = 74;
const R = 24;

/**
 * A clock tower over the panel: one turn of its dial is the whole interview. Ticks mark where each
 * stretch ends, and the time gone fills in amber, like the bar below it.
 */
export function ClockTower({ plan, minutes }: { plan: Phase[]; minutes: number }) {
  const total = plan.reduce((sum, p) => sum + p.minutes, 0);
  const share = Math.min(1, Math.max(0, minutes / total));
  const wall = 'var(--wall-4)';
  let start = 0;
  const ticks = plan.map((p) => {
    start += p.minutes;
    return start / total;
  });
  return (
    <svg viewBox="0 -24 100 214" className="clock-tower" aria-hidden="true">
      <RoofProp kind="dome" x={0} w={100} top={34} wall={wall} />
      <path d="M16 34h68v156H16z" fill={wall} />
      <Cornice x={16} y={36} w={68} />
      <circle cx={CX} cy={CY} r={R + 4} fill="var(--trim)" />
      <circle cx={CX} cy={CY} r={R} fill="var(--clock-face)" />
      {share > 0 && <path d={wedge(share)} fill="var(--read)" opacity="0.85" />}
      <path
        d={ticks.map((t) => tick(t)).join('')}
        stroke="var(--clock-hand)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d={`M${CX} ${CY}L${point(share, R - 5).join(' ')}`}
        stroke="var(--clock-hand)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx={CX} cy={CY} r="3" fill="var(--clock-hand)" />
      <path d="M38 190v-46a12 12 0 0 1 24 0v46z" fill="var(--window-dark)" />
      <rect x="16" y="182" width="68" height="8" fill="var(--trim-dark)" />
    </svg>
  );
}

/** A point on the dial, a share of the way round from the top. */
function point(share: number, r: number): [number, number] {
  const a = share * Math.PI * 2 - Math.PI / 2;
  return [
    Math.round((CX + Math.cos(a) * r) * 10) / 10,
    Math.round((CY + Math.sin(a) * r) * 10) / 10,
  ];
}

function tick(share: number): string {
  const [x1, y1] = point(share, R - 6);
  const [x2, y2] = point(share, R - 1);
  return `M${x1} ${y1}L${x2} ${y2}`;
}

function wedge(share: number): string {
  if (share >= 1) return `M${CX - R} ${CY}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 -${R * 2} 0`;
  const [x, y] = point(share, R);
  return `M${CX} ${CY}V${CY - R}A${R} ${R} 0 ${share > 0.5 ? 1 : 0} 1 ${x} ${y}Z`;
}
