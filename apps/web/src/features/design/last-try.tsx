'use client';

import { type DesignKind, rubric } from '@lt/content/design-interview';
import { useProgress } from '@/shared/progress/progress';

/** How your latest try went, for the list of design problems. */
export function LastTry({ slug, kind }: { slug: string; kind: DesignKind }) {
  const last = useProgress().designs.find((d) => d.slug === slug);
  if (!last) return null;
  const points = Object.values(last.scores).reduce<number>((sum, n) => sum + n, 0);
  return (
    <span className="text-accent">
      {points} of {rubric[kind].length * 2} last time
    </span>
  );
}
