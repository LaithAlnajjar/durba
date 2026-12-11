'use client';

import { litSections } from './chapters';
import { useProgress } from './progress';

/** One small window per section of a chapter, lit once read. */
export function ChapterLights({
  topic,
  chapter,
  sections,
}: {
  topic: string;
  chapter: string;
  sections: string[];
}) {
  const { chapters } = useProgress();
  const lit = litSections({ topic, slug: chapter, sections }, chapters);
  return (
    <span
      className="chapter-lights visitor:hidden"
      role="img"
      aria-label={`${lit.length} of ${sections.length} parts read`}
    >
      {sections.map((id) => (
        <span key={id} data-lit={lit.includes(id) || undefined} />
      ))}
    </span>
  );
}
