export const listNames = {
  blind75: 'Blind 75',
  neetcode150: 'NeetCode 150',
  neetcode250: 'NeetCode 250',
  coreSkills: 'Core Skills',
} as const;
export type ListId = keyof typeof listNames;
