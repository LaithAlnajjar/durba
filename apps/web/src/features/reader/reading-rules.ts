export type SectionState = 'read' | 'here' | 'ahead';

/** Seconds a section must be on screen before its light comes on, so skimming past doesn't count. */
export const SECONDS_TO_READ = 8;

/** The text before the first heading. It has no heading id of its own. */
export const START = 'start';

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

/** Saved ids, minus anything unreadable or no longer in the guide. */
export function parseRead(saved: string | null, sections: string[]): Set<string> {
  try {
    const ids: unknown = JSON.parse(saved ?? '[]');
    return new Set(Array.isArray(ids) ? sections.filter((id) => ids.includes(id)) : []);
  } catch {
    return new Set();
  }
}
