import type { Muscle } from '@lt/shared';

const SHAPE =
  'M60 34c-6 3-16 4-24 8-7 4-8 12-8 20l-5 26-5 28c-1 6 1 12 4 12s5-5 6-11l7-26 5-18 2 16c1 10-3 18-4 30l1 34 2 24-1 30 2 22-5 6h14l2-10 2-44 4-34 3-40z';
const SHOULDER = 'M38 44c-7 2-10 8-10 17 5 0 10-4 12-9z';
const UPPER_ARM = 'M28 64c-3 8-4 14-4 21 4 2 7 0 9-4 2-7 3-13 3-19z';

/** The left half of each muscle. The right half is its mirror image. */
const FRONT: [Muscle, string][] = [
  ['traps', 'M58 37l-19 6c4 2 12 3 19 3z'],
  ['shoulders', SHOULDER],
  ['chest', 'M59 48c-7-2-14-2-18 2-3 6-1 14 4 17 6 2 12 0 14-3z'],
  ['biceps', UPPER_ARM],
  ['abs', 'M59 70h-9v9h9zM59 81h-9v9h9zM59 92h-8c0 6 3 12 8 15z'],
  ['quads', 'M55 116c-7-4-13-5-16-2-3 14-2 30 2 45 4 4 9 3 11-1 3-14 4-28 3-42z'],
  ['calves', 'M41 172c-2 10 0 20 2 29 3 2 5 1 6-1 1-10 1-20 0-28z'],
];
const BACK: [Muscle, string][] = [
  ['traps', 'M58 37l-19 6c4 2 12 3 19 3z'],
  ['shoulders', SHOULDER],
  ['back', 'M59 50c-8 0-14-1-18 2 0 12 4 26 11 34l7 2z'],
  ['triceps', UPPER_ARM],
  ['lower-back', 'M59 90l-8-2c-1 6-1 10-3 15l11 1z'],
  ['glutes', 'M59 106c-9-3-18 0-20 7-1 8 4 14 11 14 6 0 9-3 9-8z'],
  ['hamstrings', 'M55 130c-6 2-11 1-15-1-1 12 0 22 3 32 4 2 7 1 9-2 2-9 3-19 3-29z'],
  ['calves', 'M50 168c-5-2-9 0-10 5-1 9 1 16 4 21 3 1 5 0 6-3 1-8 1-16 0-23z'],
];

export type Side = 'front' | 'back';
const SIDES = { front: FRONT, back: BACK };

/** A small body with an exercise's muscles lit, from the side that shows the first one. */
export function Body({ muscles, className }: { muscles: Muscle[]; className?: string }) {
  const [main] = muscles;
  const side = main && !FRONT.some(([m]) => m === main) ? 'back' : 'front';
  return (
    <Figure
      side={side}
      className={className}
      fill={(m) => (muscles.includes(m) ? 'var(--muscle-on)' : 'var(--muscle)')}
    />
  );
}

/** One side of a body, each muscle in its own colour. Muscles can be tapped when `onMuscle` is given. */
export function Figure({
  side,
  fill,
  className,
  chosen,
  onMuscle,
}: {
  side: Side;
  fill: (muscle: Muscle) => string;
  className?: string;
  chosen?: Muscle;
  onMuscle?: (muscle: Muscle) => void;
}) {
  return (
    <svg viewBox="14 0 92 232" aria-hidden="true" className={className}>
      <g fill="var(--skin)">
        <ellipse cx="60" cy="17" rx="11" ry="14" />
        <path d="M54 28h12v10H54z" />
        <Both d={SHAPE} />
      </g>
      {SIDES[side].map(([muscle, d]) => (
        // The list beside the body does the same for keyboards and screen readers.
        // biome-ignore lint/a11y/noStaticElementInteractions: a shape can't be a button
        <g
          key={muscle}
          fill={fill(muscle)}
          stroke={chosen === muscle ? 'var(--ink)' : undefined}
          strokeWidth={chosen === muscle ? 2 : undefined}
          className={onMuscle && 'cursor-pointer'}
          onClick={onMuscle && (() => onMuscle(muscle))}
        >
          <Both d={d} />
        </g>
      ))}
    </svg>
  );
}
function Both({ d }: { d: string }) {
  return (
    <>
      <path d={d} />
      <path d={d} transform="matrix(-1 0 0 1 120 0)" />
    </>
  );
}
