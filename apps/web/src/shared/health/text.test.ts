import { expect, it } from 'vitest';
import { dayOf } from '@/shared/progress/schedule';
import { repsText, whenText } from './text';

it('writes reps the way the notes do', () => {
  expect(repsText([{ reps: 8 }, { reps: 7.5 }, { reps: null }])).toBe('8-7.5-~');
  expect(repsText([{ reps: null }, { reps: null }])).toBe('~');
});

it('says when, the closer the plainer', () => {
  const today = dayOf('2027-01-14T12:00:00');
  expect(
    [
      '2027-01-14T07:00:00',
      '2027-01-13T23:00:00',
      '2027-01-11T18:00:00',
      '2027-01-07T18:00:00',
    ].map((t) => whenText(t, today)),
  ).toEqual(['Today', 'Yesterday', 'Monday', '7 Jan']);
});
