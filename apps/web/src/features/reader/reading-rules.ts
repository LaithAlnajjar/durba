import { START } from '@/shared/sections';

export type SectionState = 'read' | 'here' | 'ahead';

/** Seconds a section must be on screen before its light comes on, so skimming past doesn't count. */
export const SECONDS_TO_READ = 8;

/**
 * The heading you are under: the last one whose top has passed `line`.
 * At the very end of the page it is always the last heading, which may never reach the line.
 */
export function currentHeading(
  headings: { id: string; top: number }[],
  line: number,
  atEnd: boolean,
): string {
  const passed = atEnd ? headings : headings.filter((h) => h.top < line);
  return passed.at(-1)?.id ?? START;
}

export function sectionState(id: string, here: string, read: ReadonlySet<string>): SectionState {
  if (id === here) return 'here';
  return read.has(id) ? 'read' : 'ahead';
}
