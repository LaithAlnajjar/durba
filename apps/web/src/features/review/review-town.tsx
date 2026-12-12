import { Lantern, Plant, RoofProp } from '@/shared/town';

/** A lantern on a wall bracket beside the heading. It is lit when something is due. */
export function DueLantern({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 40 54" className="review-lantern" aria-hidden="true">
      <rect x="3" y="2" width="5" height="18" rx="1" fill="var(--trim)" />
      <path d="M8 6h6" stroke="var(--iron)" strokeWidth="2.2" />
      <Lantern x={26} y={18} lit={lit} size={1.25} />
    </svg>
  );
}

/**
 * A row of small arched windows, one for each question in the round: lit once answered (or, in a
 * round of which pattern, answered right), white for the one in front of you.
 */
export function RoundWindows({
  total,
  lit,
  here,
}: {
  total: number;
  lit: (i: number) => boolean;
  here: number | undefined;
}) {
  return (
    <span className="review-windows" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: one window per question, always in order
          key={i}
          data-lit={lit(i) || undefined}
          data-here={i === here || undefined}
        />
      ))}
    </span>
  );
}

/** What stands on the roof of the activity house: washing on a line, a tank and a pot. */
export function ActivityRoof() {
  return (
    <svg viewBox="0 0 320 46" className="activity-roof" aria-hidden="true">
      <RoofProp kind="line" x={6} w={150} top={46} wall="var(--wall-1)" seed={4} />
      <RoofProp kind="tank" x={150} w={120} top={46} wall="var(--wall-1)" seed={6} />
      <Plant x={300} ground={46} size={0.9} kind="flowers" seed={12} />
    </svg>
  );
}
