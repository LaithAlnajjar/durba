import type { Day } from '@/shared/progress/schedule';

const DAY = 86_400_000;

/** `2027-01-31` as a day. Not a moment: it is the same day in every time zone. */
export const dayOfDate = (date: string): Day => Date.parse(date) / DAY;

export const dateOfDay = (day: Day): string => new Date(day * DAY).toISOString().slice(0, 10);

/** Weeks of training start on Sunday. */
export const weekStart = (day: Day): Day => day - ((day + 4) % 7);
