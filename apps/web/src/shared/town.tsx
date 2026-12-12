/**
 * Pieces of the town, drawn in SVG user units: windows, doors, lanterns, plants and roofs. Colours
 * come from the theme, and parts that only make sense at night or by day carry `night-only` or
 * `day-only`. Everything that scatters uses a seed, so the server and the browser draw the same.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;

/** An arched opening: straight sides up from the sill, a half circle on top. */
export function arch(x: number, sill: number, w: number, h: number): string {
  const r = w / 2;
  const spring = sill - (h - r);
  return `M${r1(x)} ${r1(sill)}V${r1(spring)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(x + w)} ${r1(spring)}V${r1(sill)}Z`;
}

export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Circles as one path: fewer elements, and nothing to key. */
export function dots(list: readonly (readonly number[])[]): string {
  return list
    .map(
      ([cx = 0, cy = 0, r = 1]) =>
        `M${r1(cx - r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(r * 2)} 0a${r1(r)} ${r1(r)} 0 1 0 -${r1(r * 2)} 0`,
    )
    .join('');
}

/** Leaves in two greens: each dot is [x, y, radius, 1 for the lighter green]. */
function Leaves({ dots: list }: { dots: (readonly number[])[] }) {
  return (
    <>
      <path d={dots(list.filter((d) => !d[3]))} fill="var(--plant)" />
      <path d={dots(list.filter((d) => d[3]))} fill="var(--plant-light)" />
    </>
  );
}

/** Lines across an arch that stay inside it: the slats of a closed shutter. */
function slats(x: number, sill: number, w: number, h: number, step: number): string {
  const r = w / 2;
  const cx = x + r;
  const spring = sill - (h - r);
  let d = '';
  for (let y = sill - step / 2; y > sill - h + 2; y -= step) {
    let half = r - 1.5;
    if (y < spring) {
      const dy = spring - y;
      if (dy >= r - 1) continue;
      half = Math.sqrt(r * r - dy * dy) - 1.5;
    }
    if (half >= 1.5) d += `M${r1(cx - half)} ${r1(y)}H${r1(cx + half)}`;
  }
  return d;
}

const RINGS = [1, 0.82, 0.66, 0.52, 0.4, 0.3];

/** Soft light around something lit. Only at night. */
export function Glow({
  cx,
  cy,
  r,
  strength = 1,
}: {
  cx: number;
  cy: number;
  r: number;
  strength?: number;
}) {
  return (
    <g className="night-only" fill="var(--read)">
      {RINGS.map((k) => (
        <circle key={k} cx={r1(cx)} cy={r1(cy)} r={r1(r * k)} opacity={r1(32 * strength) / 1000} />
      ))}
    </g>
  );
}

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

export function Plant({
  x,
  ground,
  size = 1,
  kind = 'bush',
  seed = 1,
}: {
  x: number;
  ground: number;
  size?: number;
  kind?: 'bush' | 'flowers' | 'olive';
  seed?: number;
}) {
  const random = seeded(seed);
  const s = (n: number) => n * size;
  const pw = s(18);
  const ph = s(16);
  const leaves: { cx: number; cy: number; r: number; light: boolean }[] = [];
  if (kind === 'olive') {
    for (let i = 0; i < 9; i++) {
      const a = random() * Math.PI * 2;
      const d = random() * s(15);
      leaves.push({
        cx: x + Math.cos(a) * d * 1.3,
        cy: ground - ph - s(40) + Math.sin(a) * d * 0.8,
        r: s(7 + random() * 5),
        light: i % 3 === 0,
      });
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      leaves.push({
        cx: x + Math.cos(a) * s(8),
        cy: ground - ph - s(4) + Math.sin(a) * s(8),
        r: s(5.5 + random() * 2.5),
        light: i % 2 === 1,
      });
    }
  }
  const blooms =
    kind === 'flowers'
      ? Array.from({ length: 5 }, () => [
          x - s(9) + random() * s(18),
          ground - ph - s(6) - random() * s(10),
        ])
      : [];
  return (
    <g>
      {kind === 'olive' && (
        <path
          d={`M${r1(x)} ${r1(ground - ph)}c-1-10 3-18 0-30M${r1(x)} ${r1(ground - ph - s(18))}l10-10`}
          fill="none"
          stroke="var(--wood-dark)"
          strokeWidth={r1(s(2.4))}
        />
      )}
      <Leaves dots={leaves.map((l) => [l.cx, l.cy, l.r, l.light ? 1 : 0])} />
      <path d={dots(blooms.map(([bx, by]) => [bx ?? 0, by ?? 0, s(2)]))} fill="var(--bloom)" />
      <path
        d={`M${r1(x - pw / 2)} ${r1(ground - ph)}h${r1(pw)}l-${r1(s(2.5))} ${r1(ph)}h-${r1(pw - s(5))}z`}
        fill="var(--pot)"
      />
      <rect
        x={r1(x - pw / 2 - s(1.5))}
        y={r1(ground - ph)}
        width={r1(pw + s(3))}
        height={r1(s(3.5))}
        fill="var(--pot)"
      />
    </g>
  );
}

export function FlowerBox({
  x,
  y,
  w,
  seed = 3,
}: {
  x: number;
  y: number;
  w: number;
  seed?: number;
}) {
  const random = seeded(seed);
  const leaves = Array.from(
    { length: Math.round(w / 6) },
    () => [x + 3 + random() * (w - 6), y - 2 - random() * 5, 3 + random() * 2.5, random()] as const,
  );
  const blooms = Array.from(
    { length: Math.round(w / 9) },
    () => [x + 3 + random() * (w - 6), y - 4 - random() * 6] as const,
  );
  const trails = Array.from(
    { length: 3 },
    () => [x + 6 + random() * (w - 12), 10 + random() * 8] as const,
  );
  return (
    <g>
      <Leaves dots={leaves.map(([cx, cy, r, tone]) => [cx, cy, r, tone > 0.5 ? 0 : 1])} />
      <path d={dots(blooms.map(([cx, cy]) => [cx ?? 0, cy ?? 0, 1.6]))} fill="var(--bloom)" />
      <path
        d={trails.map(([tx, len]) => `M${r1(tx)} ${r1(y + 2)}q-2 6 1 ${r1(len)}`).join('')}
        fill="none"
        stroke="var(--plant)"
        strokeWidth="1.6"
      />
      <rect x={r1(x)} y={r1(y)} width={r1(w)} height="8" fill="var(--wood-dark)" />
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

/** An eight-pointed star, for tiles and the inlay on a door. */
export function star(cx: number, cy: number, r: number): string {
  const points = Array.from({ length: 16 }, (_, k) => {
    const a = (k * Math.PI) / 8;
    const rr = k % 2 ? r * 0.55 : r;
    return `${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`;
  });
  return `M${points.join('L')}Z`;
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

/** Bougainvillea up one side of a doorway and over its top. */
export function Vine({
  x,
  ground,
  w,
  h,
  seed = 5,
}: {
  x: number;
  ground: number;
  w: number;
  h: number;
  seed?: number;
}) {
  const random = seeded(seed);
  const top = ground - h;
  const bits = Array.from({ length: 26 }, (_, i) => {
    const k = i / 26;
    const u = (k - 0.45) / 0.55;
    const px = k < 0.45 ? x + (random() - 0.5) * 10 : x + u * w * 0.95;
    const py =
      k < 0.45
        ? ground - 20 - (k / 0.45) * (h * 0.85)
        : top + 8 - Math.sin(u * Math.PI) * 9 + (random() - 0.5) * 10;
    return {
      px,
      py,
      r: 3.5 + random() * 3,
      light: random() > 0.55,
      bloom:
        random() > 0.35
          ? [px + (random() - 0.5) * 6, py + (random() - 0.5) * 6, 2 + random() * 1.6]
          : null,
    };
  });
  return (
    <g>
      <path
        d={`M${r1(x)} ${r1(ground)}c-4-${r1(h * 0.4)} 4-${r1(h * 0.7)} 2-${r1(h * 0.95)}c${r1(w * 0.3)}-14 ${r1(w * 0.7)}-8 ${r1(w * 0.95)} 6`}
        fill="none"
        stroke="var(--wood-dark)"
        strokeWidth="2"
      />
      <Leaves dots={bits.map((b) => [b.px, b.py, b.r, b.light ? 1 : 0])} />
      <path
        d={dots(bits.flatMap((b) => (b.bloom ? [b.bloom as [number, number, number]] : [])))}
        fill="var(--bloom)"
      />
    </g>
  );
}

/** Small battlements along a flat roof. */
export function Parapet({ x, y, w }: { x: number; y: number; w: number }) {
  const n = Math.max(2, Math.round(w / 22));
  const step = w / n;
  let d = '';
  for (let i = 0; i < n; i++)
    d += `M${r1(x + i * step + step * 0.2)} ${r1(y)}h${r1(step * 0.6)}v-7h-${r1(step * 0.6)}z`;
  return <path d={d} fill="var(--trim-dark)" />;
}

/** A moulded band along the top of a wall, with a row of small blocks under it. */
export function Cornice({ x, y, w }: { x: number; y: number; w: number }) {
  let d = '';
  for (let px = x + 4; px < x + w - 2; px += 11) d += `M${r1(px)} ${r1(y + 11)}h5v4h-5z`;
  return (
    <g>
      <rect x={r1(x - 5)} y={r1(y)} width={r1(w + 10)} height="7" fill="var(--trim)" />
      <rect x={r1(x - 2)} y={r1(y + 7)} width={r1(w + 4)} height="4" fill="var(--trim-dark)" />
      <path d={d} fill="var(--trim-dark)" />
      <rect x={r1(x)} y={r1(y + 15)} width={r1(w)} height="5" fill="var(--shade-soft)" />
    </g>
  );
}

export type RoofKind = 'plain' | 'tank' | 'dish' | 'dome' | 'line' | 'pergola';

/** What stands on a roof. `top` is where the roof is. */
export function RoofProp({
  kind,
  x,
  w,
  top,
  wall,
  seed = 7,
}: {
  kind: RoofKind;
  x: number;
  w: number;
  top: number;
  wall: string;
  seed?: number;
}) {
  const random = seeded(seed);
  switch (kind) {
    case 'tank': {
      const tx = x + w * 0.6;
      return (
        <g>
          <path
            d={`M${r1(tx + 3)} ${r1(top)}v-12M${r1(tx + 31)} ${r1(top)}v-12M${r1(tx + 3)} ${r1(top - 6)}L${r1(tx + 31)} ${r1(top - 12)}M${r1(tx - 2)} ${r1(top - 18)}h-8v18`}
            fill="none"
            stroke="var(--iron)"
            strokeWidth="2"
          />
          <rect x={r1(tx)} y={r1(top - 36)} width="34" height="24" rx="3" fill="var(--trim-dark)" />
          <path d={`M${r1(tx)} ${r1(top - 33)}a17 5 0 0 1 34 0z`} fill="var(--trim)" />
        </g>
      );
    }
    case 'dish': {
      const dx = x + w * 0.24;
      return (
        <g>
          <path
            d={`M${r1(dx)} ${r1(top)}v-16M${r1(dx - 1)} ${r1(top - 22)}l7 -7`}
            fill="none"
            stroke="var(--iron)"
            strokeWidth="2"
          />
          <path d={`M${r1(dx - 13)} ${r1(top - 30)}a14 14 0 0 0 24 14z`} fill="var(--trim)" />
          <Plant x={x + w * 0.72} ground={top} size={0.8} kind="flowers" seed={seed} />
        </g>
      );
    }
    case 'dome': {
      const cx = x + w / 2;
      return (
        <g>
          <rect x={r1(cx - 34)} y={r1(top - 12)} width="68" height="12" fill={wall} />
          <path d={`M${r1(cx - 30)} ${r1(top - 12)}a30 32 0 0 1 60 0z`} fill={wall} />
          <path
            d={`M${r1(cx - 30)} ${r1(top - 12)}a30 32 0 0 1 30 -32v32z`}
            fill="var(--shade-soft)"
          />
          <path d={`M${r1(cx)} ${r1(top - 44)}v-12`} stroke="var(--trim)" strokeWidth="2.4" />
        </g>
      );
    }
    case 'line': {
      const cloths = [0, 1, 2].map((i) => {
        const cx = x + 30 + i * ((w - 60) / 2);
        const sag = 6 * Math.sin((Math.PI * (cx - x - 12)) / (w - 24));
        return { cx, y: top - 30 + sag, w: 14 + random() * 8, h: 14 + random() * 6 };
      });
      return (
        <g>
          <path
            d={`M${r1(x + 12)} ${r1(top)}v-34M${r1(x + w - 12)} ${r1(top)}v-34`}
            stroke="var(--iron)"
            strokeWidth="2"
          />
          <path
            d={`M${r1(x + 12)} ${r1(top - 32)}Q${r1(x + w / 2)} ${r1(top - 20)} ${r1(x + w - 12)} ${r1(top - 32)}`}
            fill="none"
            stroke="var(--iron)"
            strokeWidth="1"
          />
          {cloths.map((c, i) => (
            <rect
              key={c.cx}
              x={r1(c.cx - c.w / 2)}
              y={r1(c.y)}
              width={r1(c.w)}
              height={r1(c.h)}
              fill={`var(--cloth-${i + 1})`}
            />
          ))}
        </g>
      );
    }
    case 'pergola': {
      const px = x + 10;
      const pw = w * 0.6;
      const leaves = Array.from(
        { length: 12 },
        () =>
          [
            px + random() * pw,
            top - 33 + (random() - 0.5) * 6,
            3 + random() * 2.5,
            random(),
          ] as const,
      );
      const blooms = Array.from(
        { length: 6 },
        () => [px + random() * pw, top - 31 + random() * 8] as const,
      );
      return (
        <g>
          <path
            d={`M${r1(px)} ${r1(top)}v-30M${r1(px + pw)} ${r1(top)}v-30`}
            stroke="var(--wood-dark)"
            strokeWidth="2.4"
          />
          <rect
            x={r1(px - 6)}
            y={r1(top - 32)}
            width={r1(pw + 12)}
            height="3"
            fill="var(--wood-dark)"
          />
          <Leaves dots={leaves.map(([cx, cy, r, tone]) => [cx, cy, r, tone > 0.5 ? 0 : 1])} />
          <path d={dots(blooms.map(([cx, cy]) => [cx ?? 0, cy ?? 0, 1.8]))} fill="var(--bloom)" />
          <Plant x={x + w - 22} ground={top} size={0.9} seed={seed + 2} />
        </g>
      );
    }
    case 'plain':
      return null;
  }
}

/** Rooftops far away, low in contrast, for depth. A few windows are lit. */
export function FarRooftops({
  width,
  ground,
  height,
  seed,
  near,
}: {
  width: number;
  ground: number;
  height: number;
  seed: number;
  near: boolean;
}) {
  const random = seeded(seed);
  const shapes: string[] = [];
  const windows: [number, number][] = [];
  let x = -10;
  while (x < width + 10) {
    const bw = 50 + random() * 90;
    const bh = height * (0.35 + random() * 0.65);
    shapes.push(`M${r1(x)} ${r1(ground)}V${r1(ground - bh)}h${r1(bw + 1)}V${r1(ground)}z`);
    const extra = random();
    if (extra > 0.82) shapes.push(`M${r1(x + bw / 2 - 20)} ${r1(ground - bh)}a20 22 0 0 1 40 0z`);
    else if (extra > 0.6) shapes.push(`M${r1(x + bw * 0.6)} ${r1(ground - bh)}v-16h22v16z`);
    else if (extra > 0.5)
      shapes.push(`M${r1(x + bw * 0.3)} ${r1(ground - bh)}c-8-30 0-70 6-80c6 10 14 50 6 80z`);
    if (near) {
      for (let k = 0; k < 4; k++) {
        if (random() > 0.55)
          windows.push([x + 8 + random() * (bw - 16), ground - bh + 14 + random() * (bh - 30)]);
      }
    }
    x += bw;
  }
  return (
    <g>
      <path d={shapes.join('')} fill={near ? 'var(--far)' : 'var(--farther)'} />
      {windows.map(([wx, wy]) => (
        <rect
          key={`${r1(wx)}-${r1(wy)}`}
          x={r1(wx)}
          y={r1(wy)}
          width="5"
          height="7"
          rx="2.5"
          fill="var(--far-window)"
          opacity="0.7"
        />
      ))}
    </g>
  );
}

/** A lamp post, casting light on the pavement at night. */
export function StreetLamp({ x, ground, h }: { x: number; ground: number; h: number }) {
  return (
    <g>
      <g className="night-only" fill="var(--read)">
        <path
          d={`M${r1(x + 22)} ${r1(ground - h + 16)}L${r1(x - 40)} ${r1(ground)}H${r1(x + 84)}Z`}
          opacity="0.07"
        />
        <ellipse cx={r1(x + 22)} cy={r1(ground - 2)} rx="64" ry="7" opacity="0.14" />
      </g>
      <path
        d={`M${r1(x)} ${r1(ground)}V${r1(ground - h)}q0 -10 12 -10h10`}
        fill="none"
        stroke="var(--iron)"
        strokeWidth="3"
      />
      <rect x={r1(x - 5)} y={r1(ground - 10)} width="10" height="10" fill="var(--iron)" />
      <Lantern x={x + 22} y={ground - h + 2} lit size={1.1} />
    </g>
  );
}
