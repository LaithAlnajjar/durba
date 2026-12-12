'use client';

import { useProgress } from '@/shared/progress/progress';

/** A small window by a design problem, lit once you've tried it against the clock. */
export function TriedWindow({ slug }: { slug: string }) {
  const { state, designs } = useProgress();
  const tried = state === 'ready' && designs.some((d) => d.slug === slug);
  return <span className="tried-window" data-lit={tried || undefined} aria-hidden="true" />;
}
