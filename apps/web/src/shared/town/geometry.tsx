/**
 * Low-level SVG geometry primitives, deterministic PRNG, leaf dots, shutter slats, and night glow
 * shared across all pieces of the town.
 */

export const r1 = (n: number) => Math.round(n * 10) / 10;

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

/** An eight-pointed star, for tiles and the inlay on a door. */
export function star(cx: number, cy: number, r: number): string {
  const points = Array.from({ length: 16 }, (_, k) => {
    const a = (k * Math.PI) / 8;
    const rr = k % 2 ? r * 0.55 : r;
    return `${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`;
  });
  return `M${points.join('L')}Z`;
}

/** Leaves in two greens: each dot is [x, y, radius, 1 for the lighter green]. */
export function Leaves({ dots: list }: { dots: (readonly number[])[] }) {
  return (
    <>
      <path d={dots(list.filter((d) => !d[3]))} fill="var(--plant)" />
      <path d={dots(list.filter((d) => d[3]))} fill="var(--plant-light)" />
    </>
  );
}

/** Lines across an arch that stay inside it: the slats of a closed shutter. */
export function slats(x: number, sill: number, w: number, h: number, step: number): string {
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
