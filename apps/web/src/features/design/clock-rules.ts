/** A running clock, as it is kept in the browser so that a reload doesn't lose it. */
export interface Clock {
  /** When it was last started, in milliseconds. Missing while it is paused. */
  since?: number;
  /** Milliseconds from before that. */
  before: number;
}

export const elapsed = (clock: Clock, now: number): number =>
  clock.before + (clock.since === undefined ? 0 : Math.max(0, now - clock.since));

export const pause = (clock: Clock, now: number): Clock => ({ before: elapsed(clock, now) });

export const resume = (clock: Clock, now: number): Clock =>
  clock.since === undefined ? { ...clock, since: now } : clock;

/** Anything that isn't a saved clock counts as none. */
export function parseClock(saved: string | null): Clock | undefined {
  try {
    const { since, before }: Partial<Clock> = JSON.parse(saved ?? '{}');
    if (typeof before !== 'number') return undefined;
    return typeof since === 'number' ? { since, before } : { before };
  } catch {
    return undefined;
  }
}

/** 75 seconds is "1:15". */
export function clockText(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
