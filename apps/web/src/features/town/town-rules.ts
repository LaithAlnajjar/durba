import type { ProblemProgress } from '@lt/shared';
import {
  type ChaptersRead,
  lastVisited,
  litSections,
  type WrittenChapter,
} from '@/shared/progress/chapters';

export interface TownProblem {
  slug: string;
  title: string;
  topic: string;
}

export interface Door {
  href: string;
  title: string;
  why: string;
  /** Missing for a door that isn't on one street. */
  topic?: string;
}

type Problems = ReadonlyMap<string, Pick<ProblemProgress, 'status'>>;

/**
 * How many of a house's windows are lit, when the topic will have `planned` chapters. Any reading
 * lights at least one, and all of them are lit only when everything planned has been read.
 */
export function litWindows(
  windows: number,
  planned: number,
  chapters: WrittenChapter[],
  read: ChaptersRead,
): number {
  const done = chapters.reduce(
    (sum, c) => sum + litSections(c, read).length / c.sections.length,
    0,
  );
  if (done === 0) return 0;
  const share = done / Math.max(planned, chapters.length);
  return share >= 1 ? windows : Math.max(1, Math.min(windows - 1, Math.round(share * windows)));
}

/**
 * Up to three things worth doing now: finish what you started, then the next unread chapter, then a
 * problem from the street you were last on. Anything `due` for review is the first door. `chapters` and `problems` are in study order.
 */
export function doorsToKnockOn(
  chapters: WrittenChapter[],
  problems: TownProblem[],
  read: ChaptersRead,
  tried: Problems,
  due = '',
): Door[] {
  const here = lastVisited(chapters, read);
  const left = (c: WrittenChapter) => c.sections.length - litSections(c, read).length;
  const doors: Door[] = due
    ? [{ href: '/review', title: 'Review', why: `${due} to bring back.` }]
    : [];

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
  return doors.slice(0, 3);
}

const door = ({ href, title, topic }: WrittenChapter) => ({ href, title, topic });
