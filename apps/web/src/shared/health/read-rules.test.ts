import { expect, it } from 'vitest';
import { dayOfDate } from './days';
import { findExercise, readLine, readWorkouts } from './read-rules';

/** As `95x8 95x8`, with `-` for no weight and `~` for a set that wasn't counted. */
const short = (line: string) => {
  const read = readLine(line);
  return (
    read && [
      read.name,
      read.unit,
      read.sets.map((s) => `${s.weight ?? '-'}x${s.reps ?? '~'}`).join(' '),
    ]
  );
};

it.each([
  ['Bench Press 95lbs 8-8', ['Bench Press', 'lb', '95x8 95x8']],
  ['Bench 95 8-8', ['Bench', undefined, '95x8 95x8']],
  ['Lat Pulldown 50kg 10-7.5', ['Lat Pulldown', 'kg', '50x10 50x7.5']],
  ['Bicep Curls 30lbs 9', ['Bicep Curls', 'lb', '30x9']],
  ['Pressdown 40 lbs ~', ['Pressdown', 'lb', '40x~']],
  ['Hanging Leg Raises ~', ['Hanging Leg Raises', undefined, '-x~']],
  ['Push-ups 20-15', ['Push-ups', undefined, '-x20 -x15']],
  ['Row 22.5kg 10 - 9 – 8', ['Row', 'kg', '22.5x10 22.5x9 22.5x8']],
  ['Row 60kg 10-~', ['Row', 'kg', '60x10 60x~']],
  ['Squat 60kg 8 80kg 6-5', ['Squat', 'kg', '60x8 80x6 80x5']],
  ['21s curl 30lbs 9', ['21s curl', 'lb', '30x9']],
  ['60 11-7', ['', undefined, '60x11 60x7']],
  ['11-7', ['', undefined, '-x11 -x7']],
  ['~', ['', undefined, '-x~']],
])('reads %s', (line, expected) => {
  expect(short(line)).toEqual(expected);
});

it('adds up a bar and plates in different units, and keeps what you typed', () => {
  expect(readLine('Bench 65lbs 15 45lbs+20kg 6')).toEqual({
    name: 'Bench',
    unit: 'lb',
    sets: [
      { weight: 65, reps: 15 },
      { weight: 89.1, reps: 6 },
    ],
    note: '65lbs, 45lbs+20kg',
  });
  expect(readLine('Bench 20kg + 20kg 8')).toMatchObject({ sets: [{ weight: 40 }], note: '' });
});

it.each(['Row 100lb', 'Bench', 'Bench 95lbs 8-', 'Bench 95lbs 7.3', 'Bench 95stone 8', ''])(
  'does not guess at "%s"',
  (line) => {
    expect(readLine(line)).toBeUndefined();
  },
);

it('reads pasted notes, one workout under each date', () => {
  const notes = `Sunday 3/1
Bench Press 60kg 8-8
Row 100lb
=====================

Tuesday 5/1
  Leg Press 90kg 15-12
Calf Raise ~`;
  const read = readWorkouts(notes, dayOfDate('2027-01-06'));
  expect(read.map((w) => [w.date, w.lines.map((l) => l.name), w.unread])).toEqual([
    ['2027-01-03', ['Bench Press'], ['Row 100lb']],
    ['2027-01-05', ['Leg Press', 'Calf Raise'], []],
  ]);
});

it('reads a workout without a date', () => {
  expect(readWorkouts('Bench 60 8-8\n10-8', 0)).toMatchObject([
    { date: undefined, lines: [{ name: 'Bench' }], unread: ['10-8'] },
  ]);
  expect(readWorkouts(' \n---\n', 0)).toEqual([]);
});

it('takes the latest year a date can have, and refuses dates that do not exist', () => {
  const dateOf = (line: string) => readWorkouts(line, dayOfDate('2027-01-06'))[0];
  expect(dateOf('25/10')?.date).toBe('2026-10-25');
  expect(dateOf('6/1')?.date).toBe('2027-01-06');
  expect(dateOf('7/1')?.date).toBe('2026-01-07');
  expect(dateOf('Monday 7/1/2025')?.date).toBe('2025-01-07');
  expect(dateOf('31/2')).toMatchObject({ date: undefined, unread: ['31/2'] });
});

it('finds an exercise by any of its names, however it is spelled', () => {
  const exercises = [
    { name: 'Bicep curl', otherNames: [] },
    { name: 'Incline dumbbell press', otherNames: ['Incline DB Press'] },
    { name: 'Lat pulldown', otherNames: [] },
    { name: 'Lat pulldown close grip', otherNames: [] },
  ];
  const found = (name: string) => findExercise(name, exercises)?.name;
  expect(found('Biceps Curl')).toBe('Bicep curl');
  expect(found('BICEP CURLS')).toBe('Bicep curl');
  expect(found('incline db press')).toBe('Incline dumbbell press');
  expect(found('Latpull down close grip')).toBe('Lat pulldown close grip');
  expect(found('Lat Pulldown')).toBe('Lat pulldown');
  expect(found('Lat')).toBeUndefined();
});
