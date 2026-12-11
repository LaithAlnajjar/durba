import type { AskedProblem } from '@lt/content';
import type { ProblemProgress } from '@lt/shared';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import { dueProblems } from '@/shared/progress/due';
import type { Day } from '@/shared/progress/schedule';

type Tried = ReadonlyMap<string, Pick<ProblemProgress, 'status' | 'attempts'>>;

export interface PlanStep {
  problem: PlacedProblem;
  /** It is time to solve it again, they asked it, or it fills a gap in a topic they ask about. */
  why: 'again' | 'asked' | 'gap';
}

/** A topic the company asks about, and how you stand on those problems. */
export interface AskedTopic {
  topic: string;
  problems: PlacedProblem[];
  solved: number;
}

const PLAN_SIZE = 10;
const AGAIN_AT_MOST = 3;
const PER_GAP = 2;

/** The topics of the asked problems, the one they ask most first. */
export function askedTopics(
  asked: Pick<AskedProblem, 'slug' | 'score'>[],
  problems: PlacedProblem[],
  tried: Tried,
): AskedTopic[] {
  const placed = new Map(problems.map((p) => [p.slug, p]));
  const known = asked.flatMap(({ slug, score }) => {
    const problem = placed.get(slug);
    return problem ? [{ problem, score }] : [];
  });
  return [...Map.groupBy(known, (k) => k.problem.topic)]
    .map(([topic, mine]) => ({
      topic,
      problems: mine.map((k) => k.problem),
      solved: mine.filter((k) => isSolved(tried, k.problem)).length,
      weight: mine.reduce((sum, k) => sum + k.score, 0),
    }))
    .sort((a, b) => b.weight - a.weight)
    .map(({ weight, ...topic }) => topic);
}

/**
 * What to practise for one company, given what you've solved. Asked problems that are due again come
 * first, then two asked problems for each one that fills a gap. A gap is a topic they ask about where
 * you haven't solved half of our Core problems. `asked` is in order of importance.
 */
export function planFor(
  asked: Pick<AskedProblem, 'slug' | 'score'>[],
  problems: PlacedProblem[],
  tried: Tried,
  today: Day,
): PlanStep[] {
  const topics = askedTopics(asked, problems, tried);
  const theirs = new Set(asked.map((a) => a.slug));
  const placed = new Map(problems.map((p) => [p.slug, p]));
  const known = asked.flatMap((a) => placed.get(a.slug) ?? []);

  const again = dueProblems(known, tried, today).slice(0, AGAIN_AT_MOST);
  const unsolved = known.filter((p) => !isSolved(tried, p) && !again.includes(p));
  const gaps = topics.flatMap(({ topic }) => {
    const core = problems.filter((p) => p.topic === topic && p.lists.includes('durbaCore'));
    const open = core.filter((p) => !isSolved(tried, p));
    if (open.length * 2 <= core.length) return [];
    return open.filter((p) => !theirs.has(p.slug)).slice(0, PER_GAP);
  });

  const steps: PlanStep[] = again.map((problem) => ({ problem, why: 'again' }));
  while (steps.length < PLAN_SIZE && unsolved.length + gaps.length > 0) {
    for (const problem of unsolved.splice(0, 2)) steps.push({ problem, why: 'asked' });
    for (const problem of gaps.splice(0, 1)) steps.push({ problem, why: 'gap' });
  }
  return steps.slice(0, PLAN_SIZE);
}

const isSolved = (tried: Tried, p: PlacedProblem) => tried.get(p.slug)?.status === 'solved';
