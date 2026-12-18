/** Potted plants, window flower boxes, and bougainvillea vines. */

import { dots, Leaves, r1, seeded } from './geometry';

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
