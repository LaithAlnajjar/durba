import { type ListId, listNames } from '@lt/content/lists';
import type { Run } from '@lt/shared';
import { ownListName } from '@/shared/problems/own-lists';
import { shuffle } from '@/shared/shuffle';

export function startRun(slugs: readonly string[], random?: () => number): Run {
  return { remaining: shuffle(slugs, random), total: slugs.length };
}

/** The run once its next problem is dealt with. */
export function finishNext({ remaining, total }: Run): Run {
  return { remaining: remaining.slice(1), total };
}

/** Moves the next problem to the end. */
export function postponeNext({ remaining, total }: Run): Run {
  return { remaining: [...remaining.slice(1), ...remaining.slice(0, 1)], total };
}

export const listName = (list: string) =>
  ownListName(list) ?? listNames[list as ListId] ?? 'Everything';
