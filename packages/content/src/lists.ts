export const listNames = {
  durbaCore: 'Durba Core',
  durbaMain: 'Durba Main',
  durbaFull: 'Durba Full',
  neetcode150: 'NeetCode 150',
  neetcode250: 'NeetCode 250',
  blind75: 'Blind 75',
  coreSkills: 'Core Skills',
} as const;
export type ListId = keyof typeof listNames;

/** What a new visitor sees. */
export const DEFAULT_LIST = 'durbaMain' satisfies ListId;

/** The names to show for a problem. The sizes of our own list contain each other, so one is enough. */
export function namesOfLists(lists: ListId[]): string[] {
  const own = lists.filter((l) => l.startsWith('durba'));
  return lists.filter((l) => !own.slice(1).includes(l)).map((l) => listNames[l]);
}
