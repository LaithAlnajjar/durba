import type { ProblemProgress } from '@lt/shared';

type Saved = ReadonlyMap<string, Pick<ProblemProgress, 'lists'>>;

const PREFIX = 'mine:';

/** How a list of your own is told apart from the lists everyone has. */
export const ownListId = (name: string) => PREFIX + name;

/** The name of one of your own lists, or undefined if it is another list. */
export const ownListName = (id: string) =>
  id.startsWith(PREFIX) ? id.slice(PREFIX.length) : undefined;

/** The names of your own lists. There is one for each name you have put on a problem. */
export function ownLists(progress: Saved): string[] {
  const names = new Set([...progress.values()].flatMap((p) => p.lists));
  return [...names].sort((a, b) => a.localeCompare(b));
}

/** The same problems, with your own lists among the lists they are on. */
export const withOwnLists = <T extends { slug: string; lists: string[] }>(
  problems: T[],
  progress: Saved,
): (Omit<T, 'lists'> & { lists: string[] })[] =>
  problems.map((p) => ({
    ...p,
    lists: [...p.lists, ...(progress.get(p.slug)?.lists ?? []).map(ownListId)],
  }));
