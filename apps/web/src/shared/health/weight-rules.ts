import type { WeighIn } from '@lt/shared';
import type { Day } from '@/shared/progress/schedule';
import { dayOfDate } from './days';

/** How many days back a trend looks. */
const WINDOW = 21;

export interface TrendPoint {
  day: Day;
  /** What the scale said. */
  kg: number;
  /** Your weight without the daily ups and downs, which are mostly water. */
  trend: number;
  /** How fast it changes. Undefined until there are 3 weigh-ins over at least a week. */
  kgPerWeek: number | undefined;
}

/**
 * The trend at each weigh-in, oldest first like `weighIns`: the end of a straight line through the 21
 * days up to it. Unlike an average, a line doesn't lag behind while you lose or gain. Days without a
 * weigh-in need nothing from you.
 */
export function weightTrend(weighIns: WeighIn[]): TrendPoint[] {
  const points = weighIns.map(({ date, kg }) => ({ day: dayOfDate(date), kg }));
  return points.map(({ day, kg }, i) => {
    const recent = points.slice(0, i + 1).filter((p) => p.day > day - WINDOW);
    const middle = mean(recent.map((p) => p.day));
    const average = mean(recent.map((p) => p.kg));
    if (recent.length < 3 || day - (recent[0]?.day ?? day) < 7) {
      return { day, kg, trend: average, kgPerWeek: undefined };
    }
    const perDay =
      sum(recent.map((p) => (p.day - middle) * (p.kg - average))) /
      sum(recent.map((p) => (p.day - middle) ** 2));
    return { day, kg, trend: average + perDay * (day - middle), kgPerWeek: perDay * 7 };
  });
}

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const mean = (numbers: number[]) => sum(numbers) / numbers.length;
