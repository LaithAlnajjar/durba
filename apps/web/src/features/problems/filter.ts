import type { ListId, Problem } from '@lt/content';

export interface ListedProblem
  extends Pick<Problem, 'slug' | 'number' | 'title' | 'difficulty' | 'pattern'> {
  lists: ListId[];
  video?: string;
  leetcode: boolean;
  hasVisualizer: boolean;
}

export interface Filters {
  list: ListId | 'all';
  difficulty: Problem['difficulty'] | 'any';
  search: string;
}

export const noFilters: Filters = { list: 'neetcode150', difficulty: 'any', search: '' };

/** Searching looks through every problem, because you want to find it whatever list is open. */
export function filterProblems<T extends ListedProblem>(problems: T[], filters: Filters): T[] {
  const search = filters.search.trim().toLowerCase();
  return problems.filter((p) => {
    if (filters.difficulty !== 'any' && p.difficulty !== filters.difficulty) return false;
    if (search) return String(p.number) === search || p.title.toLowerCase().includes(search);
    return filters.list === 'all' || p.lists.includes(filters.list);
  });
}
