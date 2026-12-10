'use client';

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
  const read = chapters.get(`${topic}/${chapter}`)?.sections ?? [];
  const lit = sections.filter((id) => read.includes(id)).length;
  return (
    <span
      className="chapter-lights"
      role="img"
      aria-label={`${lit} of ${sections.length} parts read`}
    >
      {sections.map((id) => (
        <span key={id} data-lit={read.includes(id) || undefined} />
      ))}
    </span>
  );
}
