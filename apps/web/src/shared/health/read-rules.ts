import type { WeightUnit, WorkoutSet } from '@lt/shared';
import type { Day } from '@/shared/progress/schedule';
import { dateOfDay, dayOfDate } from './days';
import { convert, tidy } from './units';

/** A line of a workout as it is written in notes, like `Bench press 95lbs 8-8`. */
export interface ReadLine {
  /** As you typed it. Empty when the line is only numbers. */
  name: string;
  /** Undefined when no weight came with a unit. Then it's the one the exercise has. */
  unit: WeightUnit | undefined;
  sets: WorkoutSet[];
  /** What you typed, when it was added up from two units. */
  note: string;
}

export interface ReadWorkout {
  /** Like `2027-01-31`. Undefined when there was no date above it. */
  date: string | undefined;
  lines: ReadLine[];
  /** Lines that didn't make sense, to show and fix before saving. */
  unread: string[];
}

interface Weight {
  text: string;
  amount: number;
  unit: WeightUnit | undefined;
  mixed: boolean;
}

const NUMBER = String.raw`\d{1,4}(?:\.\d{1,2})?`;
const PART = new RegExp(`^(${NUMBER})(kg|lb)s?$`);
const REPS = /^(?:\d{1,3}(?:\.5)?|~)(?:-(?:\d{1,3}(?:\.5)?|~))*$/;

/**
 * Reads a name, then one or more times a weight and the reps at it: `Bench 65lbs 15 45lbs+20kg 6`. The
 * weight can be left out, and `~` is a set you didn't count. Undefined when it can't be read.
 */
export function readLine(line: string): ReadLine | undefined {
  const words = line
    .replace(/[–—−]/g, '-')
    .replace(/(\d)\s+(?=(?:kgs?|lbs?)\b)/gi, '$1')
    .replace(/\s*([+-])\s*(?=[\d~])/g, '$1')
    .trim()
    .split(/\s+/);
  // The name can have numbers in it, so it's only as long as it has to be.
  for (let i = 0; i < words.length; i++) {
    const read = readSets(words.slice(i).map((w) => w.toLowerCase()));
    if (!read) continue;
    // `Bench 95lsb 8` ends in a weight that was typed wrong, not in a name.
    if (i > 1 && /^\d/.test(words[i - 1] ?? '')) return undefined;
    return { name: words.slice(0, i).join(' '), ...read };
  }
  return undefined;
}

function readSets(words: string[]): Omit<ReadLine, 'name'> | undefined {
  const groups: { weight: Weight | undefined; reps: string }[] = [];
  for (let i = 0; i < words.length; i++) {
    const [word = '', next = ''] = words.slice(i);
    const weight = REPS.test(next) ? readWeight(word) : undefined;
    if (weight) i++;
    const reps = weight ? next : word;
    if (!REPS.test(reps)) return undefined;
    groups.push({ weight, reps });
  }
  if (groups.length === 0) return undefined;

  const weights = groups.flatMap(({ weight }) => weight ?? []);
  const unit = weights.find((w) => w.unit)?.unit;
  return {
    unit,
    sets: groups.flatMap(({ weight, reps }) =>
      reps.split('-').map((r) => ({
        weight: weight ? tidy(inUnit(weight, unit)) : null,
        reps: r === '~' ? null : Number(r),
      })),
    ),
    note: weights.some((w) => w.mixed || (w.unit && w.unit !== unit))
      ? weights.map((w) => w.text).join(', ')
      : '',
  };
}

/** `95`, `95lbs`, or a bar and plates in different units: `45lbs+20kg`. */
function readWeight(text: string): Weight | undefined {
  if (new RegExp(`^${NUMBER}$`).test(text)) {
    return { text, amount: Number(text), unit: undefined, mixed: false };
  }
  const parts = text.split('+').map((part) => {
    const [, amount, unit] = PART.exec(part) ?? [];
    return amount ? { amount: Number(amount), unit: unit as WeightUnit } : undefined;
  });
  const first = parts[0];
  if (!first) return undefined;
  let amount = 0;
  for (const part of parts) {
    if (!part) return undefined;
    amount += convert(part.amount, part.unit, first.unit);
  }
  return { text, amount, unit: first.unit, mixed: parts.some((p) => p?.unit !== first.unit) };
}

const inUnit = (weight: Weight, unit: WeightUnit | undefined) =>
  weight.unit && unit ? convert(weight.amount, weight.unit, unit) : weight.amount;

/**
 * Reads pasted notes: a date above each workout and one exercise on each line. A date without a year is
 * the latest one that isn't after today.
 */
export function readWorkouts(text: string, today: Day): ReadWorkout[] {
  const workouts: ReadWorkout[] = [];
  const add = (date?: string) => {
    const workout: ReadWorkout = { date, lines: [], unread: [] };
    workouts.push(workout);
    return workout;
  };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!/[\p{L}\d~]/u.test(line)) continue;
    const date = readDate(line, today);
    if (date) {
      add(date);
      continue;
    }
    const workout = workouts.at(-1) ?? add();
    const read = readLine(line);
    if (read?.name) workout.lines.push(read);
    else workout.unread.push(line);
  }
  return workouts;
}

/** `Sunday 4/10`, `4/10` or `4/10/2026`, the day first. */
function readDate(line: string, today: Day): string | undefined {
  const [, day, month, year] =
    /^(?:\p{L}+,?\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/u.exec(line) ?? [];
  if (!day || !month) return undefined;
  const inYear = (y: number) => {
    const date = `${y}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    // 31/2 becomes another day, or none at all.
    const found = dayOfDate(date);
    return !Number.isNaN(found) && dateOfDay(found) === date ? date : undefined;
  };
  if (year) return inYear(Number(year));
  const thisYear = Number(dateOfDay(today).slice(0, 4));
  const date = inYear(thisYear);
  return date && dayOfDate(date) <= today ? date : inYear(thisYear - 1);
}

interface Named {
  name: string;
  otherNames: string[];
}

/** The exercise with this name. "Biceps Curl" and "bicep curls" are the same one. */
export const findExercise = <T extends Named>(name: string, exercises: T[]): T | undefined =>
  exercises.find((e) => [e.name, ...e.otherNames].some((n) => nameKey(n) === nameKey(name)));

/** Without capitals, spaces, marks and plurals. */
const nameKey = (name: string) =>
  name
    .toLowerCase()
    .split(/[^\p{L}\d]+/u)
    .map((word) => word.replace(/s$/, ''))
    .join('');
