import type { ProblemProgress, QuestionProgress } from '@lt/shared';
import { type ChaptersRead, isRead, type WrittenChapter } from './chapters';
import { type Day, problemDue, questionDue } from './schedule';

/** A question from a guide. On a cheat sheet, the chapter is `cheat-sheet`. */
export interface QuestionRef {
  /** `topic/chapter/question`, as it is saved. */
  key: string;
  topic: string;
  chapter: string;
}

type Tried = ReadonlyMap<string, Pick<ProblemProgress, 'attempts'>>;

/** The problems to solve again, the longest overdue first. */
export function dueProblems<T extends { slug: string }>(
  problems: T[],
  tried: Tried,
  today: Day,
): T[] {
  return overdueFirst(problems, today, (p) => problemDue(tried.get(p.slug)?.attempts ?? []));
}

/**
 * The questions to answer now: those that are due again, then new ones. A question is new until you
 * answer it once, and only asked after you've read its chapter. A cheat sheet counts as read once
 * the whole topic is.
 */
export function dueQuestions<T extends QuestionRef>(
  questions: T[],
  answers: ReadonlyMap<string, QuestionProgress>,
  chapters: WrittenChapter[],
  read: ChaptersRead,
  today: Day,
): T[] {
  const finished = new Set(
    chapters.filter((c) => isRead(c, read)).map((c) => `${c.topic}/${c.slug}`),
  );
  const unfinishedTopics = new Set(chapters.filter((c) => !isRead(c, read)).map((c) => c.topic));
  const fresh = questions.filter(
    (q) =>
      !answers.has(q.key) &&
      (q.chapter === 'cheat-sheet'
        ? !unfinishedTopics.has(q.topic)
        : finished.has(`${q.topic}/${q.chapter}`)),
  );
  const again = overdueFirst(questions, today, (q) =>
    questionDue(answers.get(q.key)?.answers ?? []),
  );
  return [...again, ...fresh];
}

function overdueFirst<T>(items: T[], today: Day, due: (item: T) => Day | undefined): T[] {
  return items
    .flatMap((item) => {
      const day = due(item);
      return day !== undefined && day <= today ? [{ item, day }] : [];
    })
    .sort((a, b) => a.day - b.day)
    .map(({ item }) => item);
}

/** "2 questions and 1 problem", or an empty text when nothing is due. */
export function dueText(questions: number, problems: number): string {
  const count = (n: number, name: string) => (n > 0 ? [`${n} ${name}${n === 1 ? '' : 's'}`] : []);
  return [...count(questions, 'question'), ...count(problems, 'problem')].join(' and ');
}
