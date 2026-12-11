import type { Attempt, QuestionProgress } from '@lt/shared';

/** A day counted from 1 January 1970 in your own time zone, so "tomorrow" is simply + 1. */
export type Day = number;

/** One time you came back to something. `sureness` is from 1 to 5. */
interface Recall {
  day: Day;
  outcome: 'failed' | 'helped' | 'knew';
  sureness: number;
}

export function dayOf(time: Date | string): Day {
  const date = new Date(time);
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000);
}

/** Days to wait after knowing something, by how sure you were. */
const FIRST_WAIT = [1, 1, 2, 4, 7, 10];
/** How much longer to wait each time after that. Low sureness starts again instead. */
const GROWTH = [0, 0, 0, 2, 2.5, 3];
const LONGEST = 180;

/**
 * When to come back to something, or undefined if you never tried it.
 *
 * Each success makes the next wait longer, and a failure starts again. The new wait grows from the
 * days that really passed. So solving a problem twice in one evening doesn't push it months away,
 * and still knowing it after a long break counts for more.
 */
export function dueDay(history: Recall[]): Day | undefined {
  let wait = 0;
  let last: Day | undefined;
  for (const { day, outcome, sureness } of history.toSorted((a, b) => a.day - b.day)) {
    if (outcome === 'failed') wait = 1;
    else if (outcome === 'helped') wait = 3;
    else {
      const first = FIRST_WAIT[sureness] ?? 1;
      const growth = GROWTH[sureness] ?? 0;
      const grown = last === undefined ? 0 : Math.round((day - last) * growth);
      wait = growth === 0 ? first : Math.min(LONGEST, Math.max(first, wait, grown));
    }
    last = day;
  }
  return last === undefined ? undefined : last + wait;
}

/** A solve without a rating counts as "okay". */
export const problemDue = (attempts: Pick<Attempt, 'at' | 'result' | 'confidence'>[]) =>
  dueDay(
    attempts.toReversed().map(({ at, result, confidence }) => ({
      day: dayOf(at),
      outcome: ({ attempted: 'failed', helped: 'helped', solved: 'knew' } as const)[result],
      sureness: confidence ?? 3,
    })),
  );

export const questionDue = (answers: QuestionProgress['answers']) =>
  dueDay(
    answers
      .toReversed()
      .map(({ at, knew }) => ({ day: dayOf(at), outcome: knew ? 'knew' : 'failed', sureness: 3 })),
  );
