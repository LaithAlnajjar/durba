import { DEFAULT_LIST, listGroups, type RoadList } from '@lt/content/lists';

export type CodeLanguage = 'python' | 'typescript' | 'both' | 'java';

export interface Preferences {
  theme: 'dark' | 'light';
  code: CodeLanguage;
  /** The problem list the roadmap counts. */
  list: RoadList;
}

export const preferenceDefaults: Preferences = {
  theme: 'dark',
  code: 'python',
  list: DEFAULT_LIST,
};

/** Every value that can be saved. Anything else in the browser's storage is ignored. */
export const preferenceOptions: { [K in keyof Preferences]: Preferences[K][] } = {
  theme: ['dark', 'light'],
  code: ['python', 'typescript', 'both', 'java'],
  list: listGroups.flatMap((group) => group.lists),
};
