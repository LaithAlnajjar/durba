import type { Problem } from '@lt/content';
import { DEFAULT_LIST } from '@lt/content/lists';
import type { AttemptResult, ProblemProgress } from '@lt/shared';
import { type Day, problemDue } from '@/shared/progress/schedule';

type Saved = Pick<ProblemProgress, 'status' | 'starred' | 'attempts'>;

export interface ListedProblem extends Pick<Problem, 'slug' | 'number' | 'title' | 'difficulty'> {
  /** The name of the topic it is sorted under. */
  topic: string;
  lists: string[];
  video?: string;
  leetcode: boolean;
  hasVisualizer: boolean;
  /** Names of the companies that asked it, in the order of the latest report. */
  askedAt: string[];
}

export interface Filters {
  /** A known list, one of your own, or 'all'. */
  list: string;
  difficulty: Problem['difficulty'] | 'any';
  status: AttemptResult | 'untried' | 'due' | 'starred' | 'any';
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
  progress: ReadonlyMap<string, Saved>,
  today: Day,
): T[] {
  const search = filters.search.trim().toLowerCase();
  return problems.filter((p) => {
    if (filters.difficulty !== 'any' && p.difficulty !== filters.difficulty) return false;
    if (!hasStatus(progress.get(p.slug), filters.status, today)) return false;
    if (filters.company !== 'any' && !p.askedAt.includes(filters.company)) return false;
    if (search) return String(p.number) === search || p.title.toLowerCase().includes(search);
    return filters.list === 'all' || p.lists.includes(filters.list);
  });
}

function hasStatus(progress: Saved | undefined, wanted: Filters['status'], today: Day): boolean {
  if (wanted === 'any') return true;
  if (wanted === 'starred') return progress?.starred ?? false;
  if (wanted === 'due') return (problemDue(progress?.attempts ?? []) ?? Infinity) <= today;
  return (progress?.status ?? 'untried') === wanted;
}
