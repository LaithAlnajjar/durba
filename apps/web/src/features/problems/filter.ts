import type { ListId, Problem } from '@lt/content';
import { DEFAULT_LIST } from '@lt/content/lists';
import type { AttemptResult, ProblemProgress } from '@lt/shared';

export interface ListedProblem extends Pick<Problem, 'slug' | 'number' | 'title' | 'difficulty'> {
  /** The name of the topic it is sorted under. */
  topic: string;
  lists: ListId[];
  video?: string;
  leetcode: boolean;
  hasVisualizer: boolean;
  /** Names of the companies that asked it, in the order of the latest report. */
  askedAt: string[];
}

export interface Filters {
  list: ListId | 'all';
  difficulty: Problem['difficulty'] | 'any';
  status: AttemptResult | 'untried' | 'starred' | 'any';
  /** The name of a company, or 'any'. */
  company: string;
  search: string;
}

export const noFilters: Filters = {
  list: DEFAULT_LIST,
  difficulty: 'any',
  status: 'any',
  company: 'any',
  search: '',
};

/** Searching looks through every problem, because you want to find it whatever list is open. */
export function filterProblems<T extends ListedProblem>(
  problems: T[],
  filters: Filters,
  progress: ReadonlyMap<string, Pick<ProblemProgress, 'status' | 'starred'>>,
): T[] {
  const search = filters.search.trim().toLowerCase();
  return problems.filter((p) => {
    if (filters.difficulty !== 'any' && p.difficulty !== filters.difficulty) return false;
    if (!hasStatus(progress.get(p.slug), filters.status)) return false;
    if (filters.company !== 'any' && !p.askedAt.includes(filters.company)) return false;
    if (search) return String(p.number) === search || p.title.toLowerCase().includes(search);
    return filters.list === 'all' || p.lists.includes(filters.list);
  });
}

function hasStatus(
  progress: Pick<ProblemProgress, 'status' | 'starred'> | undefined,
  wanted: Filters['status'],
): boolean {
  if (wanted === 'any') return true;
  if (wanted === 'starred') return progress?.starred ?? false;
  return (progress?.status ?? 'untried') === wanted;
}
