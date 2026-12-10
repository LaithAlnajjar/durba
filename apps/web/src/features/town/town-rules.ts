import type { ChapterProgress, ProblemProgress } from '@lt/shared';

/** A written chapter, as much of it as the town needs. */
export interface TownChapter {
  topic: string;
  slug: string;
  title: string;
  href: string;
  /** Ids of the sections that can be lit. */
  sections: string[];
}

export interface TownProblem {
  slug: string;
  title: string;
  topic: string;
}

export interface Door {
  href: string;
  title: string;
  why: string;
  topic: string;
}

type Chapters = ReadonlyMap<string, Pick<ChapterProgress, 'sections' | 'lastReadAt'>>;
type Problems = ReadonlyMap<string, Pick<ProblemProgress, 'status'>>;

export function litSections(chapter: TownChapter, read: Chapters): string[] {
  const known = read.get(`${chapter.topic}/${chapter.slug}`)?.sections ?? [];
  return chapter.sections.filter((id) => known.includes(id));
}

/**
 * How many of a house's windows are lit, when the topic will have `planned` chapters. Any reading
 * lights at least one, and all of them are lit only when everything planned has been read.
 */
export function litWindows(
  windows: number,
  planned: number,
  chapters: TownChapter[],
  read: Chapters,
): number {
  const done = chapters.reduce(
    (sum, c) => sum + litSections(c, read).length / c.sections.length,
    0,
  );
  if (done === 0) return 0;
  const share = done / Math.max(planned, chapters.length);
  return share >= 1 ? windows : Math.max(1, Math.min(windows - 1, Math.round(share * windows)));
}

/** The written chapter opened most recently. */
export function lastVisited(chapters: TownChapter[], read: Chapters): TownChapter | undefined {
  const visits = chapters.flatMap((c) => {
    const at = read.get(`${c.topic}/${c.slug}`)?.lastReadAt;
    return at ? [{ c, at }] : [];
  });
  return visits.toSorted((a, b) => b.at.localeCompare(a.at))[0]?.c;
}

/**
 * Up to three things worth doing now: finish what you started, then the next unread chapter, then a
 * problem from the street you were last on. `chapters` and `problems` are in study order.
 */
export function doorsToKnockOn(
  chapters: TownChapter[],
  problems: TownProblem[],
  read: Chapters,
  tried: Problems,
): Door[] {
  const here = lastVisited(chapters, read);
  const left = (c: TownChapter) => c.sections.length - litSections(c, read).length;
  const doors: Door[] = [];

  if (here && left(here) > 0) {
    const parts = left(here) === 1 ? 'One part' : `${left(here)} parts`;
    doors.push({ ...door(here), why: `${parts} still dark.` });
  }
  const from = here ? chapters.indexOf(here) + 1 : 0;
  const next = [...chapters.slice(from), ...chapters.slice(0, from)].find(
    (c) => c !== here && left(c) === c.sections.length,
  );
  if (next) doors.push({ ...door(next), why: here ? 'Next along the way.' : 'The first door.' });

  const problem = problems.find(
    (p) => p.topic === (here ?? next)?.topic && tried.get(p.slug)?.status !== 'solved',
  );
  if (problem) {
    const helped = tried.get(problem.slug)?.status;
    doors.push({
      href: `/problems/${problem.slug}`,
      title: problem.title,
      why: helped ? 'A problem to try again.' : 'A problem to try.',
      topic: problem.topic,
    });
  }
  return doors;
}

const door = ({ href, title, topic }: TownChapter) => ({ href, title, topic });
