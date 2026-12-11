import type { PrepProgress } from '@lt/shared';
import { type Day, dayOf } from '@/shared/progress/schedule';

type Done = {
  problems: Iterable<Pick<PrepProgress['problems'][number], 'attempts'>>;
  questions: Iterable<Pick<PrepProgress['questions'][number], 'answers'>>;
  designs: Iterable<Pick<PrepProgress['designs'][number], 'at'>>;
};

/** How many problems, questions and designs you did on each day. */
export function practiceByDay({ problems, questions, designs }: Done): Map<Day, number> {
  const times = [
    ...[...problems].flatMap((p) => p.attempts),
    ...[...questions].flatMap((q) => q.answers),
    ...designs,
  ];
  const days = new Map<Day, number>();
  for (const { at } of times) days.set(dayOf(at), (days.get(dayOf(at)) ?? 0) + 1);
  return days;
}

/** The last `weeks` weeks up to today, from a Monday on. */
export function daysOfWeeks(weeks: number, today: Day): Day[] {
  // Day 0 was a Thursday.
  const monday = today - ((today + 3) % 7);
  const first = monday - (weeks - 1) * 7;
  return Array.from({ length: today - first + 1 }, (_, i) => first + i);
}

/** From 0 for nothing to 4 for a long session. */
export function practiceLevel(count: number): number {
  return [1, 3, 6, 10].filter((from) => count >= from).length;
}
