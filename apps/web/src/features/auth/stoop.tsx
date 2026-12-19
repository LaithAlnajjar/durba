import {
  ArchedWindow,
  Cornice,
  dots,
  FlowerBox,
  Lantern,
  Plant,
  Railing,
  StreetLamp,
  seeded,
} from '@/shared/town';

/**
 * One window of the house front. Lit, it glows at night and its shutters stand open by day. Under
 * it hang a flower box and a balcony rail; the stylesheet shows one or the other for each row.
 */
export function FacadeWindow({ lit, seed }: { lit: boolean; seed: number }) {
  return (
    <svg viewBox="-8 -64 56 82" overflow="visible" aria-hidden="true">
      <g className="rail">
        <Railing x={-4} y={17} w={48} h={13} />
      </g>
      <ArchedWindow x={0} sill={0} w={40} h={56} lit={lit} wall="var(--wall)" />
      <g className="box">
        <FlowerBox x={-1} y={5} w={42} seed={seed} />
      </g>
    </svg>
  );
}

/** The moulding along the top of the wall, as long as the screen is wide. */
export function CorniceStrip() {
  return (
    <svg className="cornice" height="22" aria-hidden="true">
      <Cornice x={0} y={0} w={4000} />
    </svg>
  );
}

/** A lantern on the wall beside the door, on an arm that reaches in towards it. */
export function DoorLantern({ side, lit }: { side: 'left' | 'right'; lit: boolean }) {
  return (
    <svg viewBox="0 0 30 40" className="door-lantern" data-side={side} aria-hidden="true">
      <rect x="1" y="3" width="4" height="13" rx="1" fill="var(--trim)" />
      <Lantern x={17} y={14} lit={lit} size={1.1} />
    </svg>
  );
}

/** A potted plant on the pavement, one each side of the door. */
export function DoorPlant({ side }: { side: 'left' | 'right' }) {
  return (
    <svg viewBox="-16 -36 32 36" className="door-plant" data-side={side} aria-hidden="true">
      <Plant
        x={0}
        ground={0}
        kind={side === 'left' ? 'flowers' : 'bush'}
        seed={side === 'left' ? 4 : 9}
      />
    </svg>
  );
}

/**
 * Bougainvillea up the left side of the door frame and over the shoulder of its arch. Drawn for a
 * door 35rem wide, whose arch rises 15.5rem: the stylesheet only shows it where the door is that
 * shape.
 */
export function DoorVine() {
  const random = seeded(21);
  const leaves: number[][] = [];
  const blooms: number[][] = [];
  // Thick over the shoulder of the arch, thinning out towards the top and down the side.
  const add = (x: number, y: number, size: number) => {
    const px = x + (random() - 0.5) * 22 * size;
    const py = y + (random() - 0.5) * 18 * size;
    leaves.push([px, py, (4 + random() * 5) * size, random() > 0.55 ? 1 : 0]);
    if (random() > 0.35)
      blooms.push([px + (random() - 0.5) * 10, py + (random() - 0.5) * 10, 2 + random() * 1.4]);
  };
  for (let t = Math.PI * 0.53; t < Math.PI; t += 0.03) {
    const size = 0.45 + Math.sin(((t - Math.PI * 0.53) / (Math.PI * 0.47)) * Math.PI) * 0.75;
    add(ARCH.cx + ARCH.a * Math.cos(t), ARCH.cy - ARCH.b * Math.sin(t), size);
    if (size > 0.9) add(ARCH.cx + ARCH.a * Math.cos(t), ARCH.cy - ARCH.b * Math.sin(t), size);
  }
  for (let y = ARCH.cy; y < 400; y += 8) add(ARCH.cx - ARCH.a, y, 0.5 + ((400 - y) / 152) * 0.5);
  return (
    <svg viewBox="0 0 560 420" className="door-vine" aria-hidden="true">
      <path
        d={`M${ARCH.cx - ARCH.a + 2} 404V${ARCH.cy}A${ARCH.a} ${ARCH.b} 0 0 1 ${ARCH.cx - 40} ${ARCH.cy - ARCH.b + 2}`}
        fill="none"
        stroke="var(--wood-dark)"
        strokeWidth="2.4"
      />
      <path d={dots(leaves.filter((l) => !l[3]))} fill="var(--plant)" />
      <path d={dots(leaves.filter((l) => l[3]))} fill="var(--plant-light)" />
      <path d={dots(blooms)} fill="var(--bloom)" />
    </svg>
  );
}

/** The middle of the stone frame round the door, in the vine's units (1 = 1px at 35rem wide). */
const ARCH = { cx: 280, cy: 248, a: 272, b: 240 };

/** A lamp post at the edge of the pavement, lighting it at night. Wide screens only. */
export function PavementLamp() {
  return (
    <svg viewBox="-10 8 98 192" className="pavement-lamp" aria-hidden="true">
      <StreetLamp x={0} ground={200} h={180} />
    </svg>
  );
}

/** An olive tree in a big pot, across the pavement from the lamp. Wide screens only. */
export function OliveTree() {
  return (
    <svg viewBox="-46 -116 92 116" className="olive-tree" aria-hidden="true">
      <Plant x={0} ground={0} size={1.4} kind="olive" seed={12} />
    </svg>
  );
}
