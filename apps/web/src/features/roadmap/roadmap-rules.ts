import type { ProblemProgress } from '@lt/shared';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import {
  type ChaptersRead,
  isRead,
  lastVisited,
  litSections,
  type WrittenChapter,
} from '@/shared/progress/chapters';
import { dueProblems } from '@/shared/progress/due';
import type { Day } from '@/shared/progress/schedule';

type Tried = ReadonlyMap<string, Pick<ProblemProgress, 'status' | 'attempts'>>;

/** How far along one topic is. */
export interface Standing {
  topic: string;
  /** In order. Only written chapters count. */
  chapters: { chapter: WrittenChapter; read: boolean }[];
  solved: number;
  problems: PlacedProblem[];
  /** Problems to solve again today, the longest overdue first. */
  due: PlacedProblem[];
  state: 'new' | 'started' | 'done' | 'empty';
}

/** Where you are, and the one thing to do there next. */
export interface NextStep {
  topic: string;
  title: string;
  href: string;
  kind: 'chapter' | 'problem' | 'review';
}

/** A topic is done once every chapter is read and every problem of the chosen list is solved. */
export function standingOf(
  topic: string,
  allChapters: WrittenChapter[],
  allProblems: PlacedProblem[],
  read: ChaptersRead,
  tried: Tried,
  today: Day,
): Standing {
  const chapters = allChapters
    .filter((c) => c.topic === topic)
    .map((chapter) => ({ chapter, read: isRead(chapter, read) }));
  const problems = allProblems.filter((p) => p.topic === topic);
  const solved = problems.filter((p) => tried.get(p.slug)?.status === 'solved').length;
  const started =
    chapters.some((c) => litSections(c.chapter, read).length > 0) ||
    problems.some((p) => tried.get(p.slug)?.status);
  const finished = chapters.every((c) => c.read) && solved === problems.length;

  let state: Standing['state'] = started ? 'started' : 'new';
  if (chapters.length + problems.length === 0) state = 'empty';
  else if (finished) state = 'done';
  const due = dueProblems(problems, tried, today);
  return { topic, chapters, solved, problems, due, state };
}

/**
 * What is due for review comes first, because it fades. Then it carries on in the topic you were last in. Once that is done, it is the first unfinished one in
 * study order, whose prerequisites come earlier and are therefore done too.
 */
export function nextStep(
  standings: Standing[],
  read: ChaptersRead,
  tried: Tried,
): NextStep | undefined {
  const review = standings.find((s) => s.due.length > 0);
  if (review?.due[0]) return { ...problemStep(review.due[0]), kind: 'review' };

  const open = standings.filter((s) => s.state === 'new' || s.state === 'started');
  const visits = standings
    .map((s) => ({ s, at: lastActive(s, read, tried) }))
    .filter((v) => v.at !== '')
    .toSorted((a, b) => b.at.localeCompare(a.at));
  const last = visits[0]?.s;
  const here = last && open.includes(last) ? last : open[0];
  if (!here) return undefined;

  const unread = here.chapters.filter((c) => !c.read).map((c) => c.chapter);
  const chapter = lastVisited(unread, read) ?? unread[0];
  if (chapter) {
    return { topic: here.topic, title: chapter.title, href: chapter.href, kind: 'chapter' };
  }
  const problem = here.problems.find((p) => tried.get(p.slug)?.status !== 'solved');
  return problem && problemStep(problem);
}

const problemStep = ({ topic, title, slug }: PlacedProblem): NextStep => ({
  topic,
  title,
  href: `/problems/${slug}`,
  kind: 'problem',
});

/** When something in this topic was last read or tried, or '' for never. */
function lastActive({ chapters, problems }: Standing, read: ChaptersRead, tried: Tried): string {
  const times = [
    ...chapters.map(({ chapter: c }) => read.get(`${c.topic}/${c.slug}`)?.lastReadAt ?? ''),
    ...problems.map((p) => tried.get(p.slug)?.attempts[0]?.at ?? ''),
  ];
  return times.toSorted().at(-1) ?? '';
}
