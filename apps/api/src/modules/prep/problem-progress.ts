import { type Attempt, attemptResults, type ProblemProgress } from '@lt/shared';

interface Row {
  slug: string;
}

/**
 * One entry per problem that was tried, starred or noted. A problem keeps its best result: failing a
 * retry means you should review it, not that you never solved it.
 */
export function summariseProblems(
  attempts: (Row & Attempt)[],
  notes: (Row & Pick<ProblemProgress, 'starred' | 'notes' | 'lists'>)[],
): ProblemProgress[] {
  const progress = new Map<string, ProblemProgress>();
  const of = (slug: string): ProblemProgress => {
    const known = progress.get(slug);
    if (known) return known;
    const fresh = {
      slug,
      status: null,
      confidence: null,
      starred: false,
      notes: '',
      lists: [],
      attempts: [],
    };
    progress.set(slug, fresh);
    return fresh;
  };

  for (const { slug, starred, notes: text, lists } of notes)
    Object.assign(of(slug), { starred, notes: text, lists });
  const newestFirst = attempts.toSorted((a, b) => b.at.localeCompare(a.at));
  for (const { slug, ...attempt } of newestFirst) {
    const problem = of(slug);
    problem.attempts.push(attempt);
    problem.confidence ??= attempt.confidence ?? null;
    if (rank(attempt.result) > rank(problem.status)) problem.status = attempt.result;
  }
  return [...progress.values()];
}

const rank = (result: ProblemProgress['status']) =>
  result === null ? -1 : attemptResults.indexOf(result);
