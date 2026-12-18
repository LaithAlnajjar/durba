/**
 * Openings and façade fixtures: arched windows, shutters, lanterns, railings, wooden screens, and
 * arched double doors.
 */

import { arch, Glow, r1, slats, star } from './geometry';

/**
 * An arched window in a stone frame, set into the wall. Lit, it glows at night and its shutters stand
 * open by day; unlit, its shutters are closed by day.
 */
export function ArchedWindow({
  x,
  sill,
  w,
  h,
  lit,
  wall,
  frame = true,
}: {
  x: number;
  sill: number;
  w: number;
  h: number;
  lit: boolean;
  /** Colour of the glazing bars: the wall around the window. */
  wall: string;
  frame?: boolean;
}) {
  const r = w / 2;
  const cx = x + r;
  const spring = sill - (h - r);
  const sw = w * 0.42;
  const sh = h - r * 0.4;
  return (
    <g>
      {lit && <Glow cx={cx} cy={sill - h * 0.45} r={h * 0.7} strength={0.6} />}
      {lit && (
        <g className="day-only shutters">
          {[x - sw - 3, x + w + 3].map((sx) => (
            <g key={sx}>
              <rect
                x={r1(sx)}
                y={r1(sill - sh)}
                width={r1(sw)}
                height={r1(sh)}
                fill="var(--window-dark)"
              />
              <path d={shutterLines(sx, sill, sw, sh)} stroke="rgb(0 0 0 / 0.18)" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}
      {frame && (
        <>
          <path d={arch(x - 4.5, sill, w + 9, h + 4.5)} fill="var(--trim)" />
          <path d={`M${r1(cx - 4)} ${r1(sill - h - 6)}h8l-1.3 7h-5.4z`} fill="var(--trim-dark)" />
        </>
      )}
      <path d={arch(x - 1.5, sill, w + 3, h + 1.5)} fill="var(--wall-shade)" />
      <path
        className="pane"
        d={arch(x, sill, w, h)}
        fill={lit ? 'var(--read)' : 'var(--window-dark)'}
      />
      {lit && (
        <rect
          x={r1(x)}
          y={r1(sill - h * 0.3)}
          width={r1(w)}
          height={r1(h * 0.3)}
          fill="var(--read-deep)"
          opacity="0.5"
        />
      )}
      {!lit && (
        <path
          className="day-only"
          d={`${slats(x, sill, w, h, 4.5)}M${r1(cx)} ${r1(sill)}V${r1(sill - h + 2)}`}
          stroke="rgb(0 0 0 / 0.17)"
          strokeWidth="1"
        />
      )}
      <path
        className={lit ? undefined : 'night-only'}
        d={`M${r1(cx)} ${r1(sill)}V${r1(sill - h)}M${r1(x)} ${r1(spring)}H${r1(x + w)}`}
        stroke={wall}
        strokeWidth="2.2"
      />
      <rect
        x={r1(cx - w / 2 - 6)}
        y={r1(sill)}
        width={r1(w + 12)}
        height="4.5"
        fill="var(--trim-dark)"
      />
      {lit && (
        <rect
          className="night-only"
          x={r1(cx - w / 2 - 6)}
          y={r1(sill)}
          width={r1(w + 12)}
          height="1.2"
          fill="var(--read)"
          opacity="0.45"
        />
      )}
    </g>
  );
}

function shutterLines(x: number, sill: number, w: number, h: number): string {
  let d = '';
  for (let y = sill - 4; y > sill - h + 3; y -= 4.5) d += `M${r1(x + 1.5)} ${r1(y)}h${r1(w - 3)}`;
  return d;
}

export function Lantern({
  x,
  y,
  lit,
  size = 1,
}: {
  x: number;
  y: number;
  lit: boolean;
  size?: number;
}) {
  const s = (n: number) => r1(n * size);
  return (
    <g>
      {lit && <Glow cx={x} cy={y + s(9)} r={s(34)} strength={1.1} />}
      <path
        d={`M${r1(x - s(10))} ${r1(y - s(6))}h${s(10)}v${s(4)}`}
        fill="none"
        stroke="var(--iron)"
        strokeWidth={s(1.8)}
      />
      <path d={`M${r1(x - s(6))} ${r1(y)}h${s(12)}l-${s(6)} -${s(5)}z`} fill="var(--iron)" />
      <rect
        x={r1(x - s(5))}
        y={r1(y)}
        width={s(10)}
        height={s(15)}
        fill={lit ? 'var(--read)' : 'var(--glass)'}
        stroke="var(--iron)"
        strokeWidth={s(1.6)}
      />
      <path d={`M${r1(x - s(6))} ${r1(y + s(15))}h${s(12)}l-${s(6)} ${s(5)}z`} fill="var(--iron)" />
    </g>
  );
}

export function Railing({ x, y, w, h = 16 }: { x: number; y: number; w: number; h?: number }) {
  let d = `M${r1(x)} ${r1(y - h)}H${r1(x + w)}M${r1(x)} ${r1(y - 4)}H${r1(x + w)}`;
  for (let px = x; px <= x + w + 0.1; px += 6) d += `M${r1(px)} ${r1(y - h)}V${r1(y)}`;
  return (
    <g>
      <rect x={r1(x - 4)} y={r1(y)} width={r1(w + 8)} height="4" fill="var(--trim-dark)" />
      <path d={d} fill="none" stroke="var(--iron)" strokeWidth="1.4" />
    </g>
  );
}

/** A wooden screen standing out from the wall. Lit from behind at night. */
export function Screen({
  x,
  y,
  w,
  h,
  lit,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lit: boolean;
}) {
  let d = '';
  for (let px = x + 4.5; px < x + w; px += 9) d += `M${r1(px)} ${r1(y)}V${r1(y + h)}`;
  for (let py = y + 9; py < y + h; py += 14) d += `M${r1(x)} ${r1(py)}H${r1(x + w)}`;
  return (
    <g>
      {lit && <Glow cx={x + w / 2} cy={y + h / 2} r={h} strength={0.6} />}
      <path d={`M${r1(x - 6)} ${r1(y)}h${r1(w + 12)}l-6 -10h-${r1(w)}z`} fill="var(--wood-dark)" />
      <rect x={r1(x)} y={r1(y)} width={r1(w)} height={r1(h)} fill="var(--wood)" />
      {lit && (
        <rect
          className="night-only"
          x={r1(x)}
          y={r1(y)}
          width={r1(w)}
          height={r1(h)}
          fill="var(--read)"
        />
      )}
      <path d={d} stroke="var(--wood-dark)" strokeWidth="2.2" />
      <rect
        x={r1(x - 1)}
        y={r1(y - 1)}
        width={r1(w + 2)}
        height={r1(h + 2)}
        fill="none"
        stroke="var(--wood-dark)"
        strokeWidth="4"
      />
      <path
        d={`M${r1(x - 4)} ${r1(y + h)}h${r1(w + 8)}l-${r1(w / 2 + 4)} 14z`}
        fill="var(--wood-dark)"
      />
    </g>
  );
}

/**
 * An arched double door in a stone frame, with a fanlight. Lit means someone is home: the fanlight
 * and lantern glow at night.
 */
export function Door({
  x,
  ground,
  w,
  h,
  colour,
  lit,
  lantern,
  inlay = false,
  className,
}: {
  x: number;
  ground: number;
  w: number;
  h: number;
  colour: string;
  lit: boolean;
  lantern?: 'left' | 'right' | 'both';
  /** Studs and a star on each leaf, for a grander door. */
  inlay?: boolean;
  className?: string;
}) {
  const s = 7;
  const r = w / 2;
  const cx = x + r;
  const bottom = ground - 5;
  const spring = bottom - (h - 5 - r);
  const ph = (bottom - spring - 14) / 2;
  const pw = w / 2 - 11;
  let fan = '';
  for (let k = 1; k < 6; k++) {
    const a = Math.PI - (k * Math.PI) / 6;
    fan += `M${r1(cx)} ${r1(spring)}L${r1(cx + Math.cos(a) * (r - 4))} ${r1(spring - Math.sin(a) * (r - 4))}`;
  }
  let panels = `M${r1(cx)} ${r1(spring)}V${r1(bottom)}`;
  for (const lx of [x + 6, cx + 5]) {
    panels += `M${r1(lx)} ${r1(spring + 6)}h${r1(pw)}v${r1(ph - 2)}h-${r1(pw)}zM${r1(lx)} ${r1(spring + 10 + ph)}h${r1(pw)}v${r1(ph - 2)}h-${r1(pw)}z`;
  }
  const studs: number[] = [];
  if (inlay) for (let y = spring + 8; y < bottom - 4; y += 9) studs.push(y);
  const lanterns =
    lantern === 'both'
      ? [x - s - 14, x + w + s + 14]
      : lantern === 'left'
        ? [x - s - 14]
        : lantern === 'right'
          ? [x + w + s + 14]
          : [];
  return (
    <g>
      <path d={arch(x - s, bottom, w + s * 2, h + s - 5)} fill="var(--trim)" />
      <path className={className} d={arch(x, bottom, w, h - 5)} fill={colour} />
      <path
        d={`M${r1(x + 4)} ${r1(spring)}A${r1(r - 4)} ${r1(r - 4)} 0 0 1 ${r1(x + w - 4)} ${r1(spring)}Z`}
        fill="var(--window-dark)"
      />
      {lit && (
        <path
          className="night-only"
          d={`M${r1(x + 4)} ${r1(spring)}A${r1(r - 4)} ${r1(r - 4)} 0 0 1 ${r1(x + w - 4)} ${r1(spring)}Z`}
          fill="var(--read)"
        />
      )}
      <path d={fan} stroke={colour} strokeWidth="1.8" />
      <path
        d={`M${r1(x)} ${r1(spring)}H${r1(x + w)}`}
        stroke="rgb(0 0 0 / 0.3)"
        strokeWidth="2.5"
      />
      <path d={panels} fill="none" stroke="rgb(0 0 0 / 0.28)" strokeWidth="1.6" />
      {inlay && (
        <>
          {studs.map((y) => (
            <g key={y} fill="var(--iron)">
              <circle cx={r1(x + 3.5)} cy={r1(y)} r="1" />
              <circle cx={r1(x + w - 3.5)} cy={r1(y)} r="1" />
            </g>
          ))}
          <path
            d={`${star(x + w / 4 + 2.5, spring + 6 + ph / 2, 5)}${star(cx + w / 4 - 2.5, spring + 6 + ph / 2, 5)}`}
            fill="rgb(0 0 0 / 0.25)"
          />
        </>
      )}
      <circle cx={r1(cx - 4)} cy={r1(spring + ph + 10)} r="1.8" fill="var(--lamp)" />
      <circle cx={r1(cx + 4)} cy={r1(spring + ph + 10)} r="1.8" fill="var(--lamp)" />
      <rect
        x={r1(x - s - 6)}
        y={r1(bottom)}
        width={r1(w + s * 2 + 12)}
        height="5"
        fill="var(--trim-dark)"
      />
      {lanterns.map((lx) => (
        <Lantern key={lx} x={lx} y={spring - 18} lit={lit} />
      ))}
    </g>
  );
}
