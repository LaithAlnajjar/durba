/** Rooflines, rooftop props, distant silhouettes, and street lamps. */

import { Plant } from './foliage';
import { dots, Leaves, r1, seeded } from './geometry';
import { Lantern } from './openings';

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
