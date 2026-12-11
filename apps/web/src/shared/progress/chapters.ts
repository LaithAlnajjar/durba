import type { ChapterProgress } from '@lt/shared';

/** A written chapter, as much of it as progress needs. */
export interface WrittenChapter {
  topic: string;
  slug: string;
  title: string;
  href: string;
  /** Ids of the sections that can be lit. */
  sections: string[];
}

export type ChaptersRead = ReadonlyMap<string, Pick<ChapterProgress, 'sections' | 'lastReadAt'>>;

export function litSections(chapter: WrittenChapter, read: ChaptersRead): string[] {
  const known = read.get(`${chapter.topic}/${chapter.slug}`)?.sections ?? [];
  return chapter.sections.filter((id) => known.includes(id));
}

export const isRead = (chapter: WrittenChapter, read: ChaptersRead) =>
  litSections(chapter, read).length === chapter.sections.length;

/** The written chapter opened most recently. */
export function lastVisited(
  chapters: WrittenChapter[],
  read: ChaptersRead,
): WrittenChapter | undefined {
  const visits = chapters.flatMap((c) => {
    const at = read.get(`${c.topic}/${c.slug}`)?.lastReadAt;
    return at ? [{ c, at }] : [];
  });
  return visits.toSorted((a, b) => b.at.localeCompare(a.at))[0]?.c;
}
