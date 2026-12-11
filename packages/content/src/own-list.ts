import type { ListId } from './lists';

/** A problem in our own list, with the topic it belongs to. */
export interface OwnListEntry {
  topic: string;
  slug: string;
  /** The smallest size of the list that holds it. Larger sizes contain the smaller ones. */
  size: 'core' | 'main' | 'full';
  /** What it teaches. Missing when the topic's practice list already says so. */
  teaches?: string;
}

const LISTS_OF_SIZE: Record<OwnListEntry['size'], ListId[]> = {
  core: ['durbaCore', 'durbaMain', 'durbaFull'],
  main: ['durbaMain', 'durbaFull'],
  full: ['durbaFull'],
};

export const ownListsOf = (entry: OwnListEntry | undefined): ListId[] =>
  entry ? LISTS_OF_SIZE[entry.size] : [];
