import { expect, it } from 'vitest';
import { waistChange, waistDue } from './waist-rules';

it('asks for a waist only after two weeks, and only once you have measured one', () => {
  expect(waistDue([], '2027-02-01')).toBeUndefined();
  const waists = [{ date: '2027-01-10', cm: 90 }];
  expect(waistDue(waists, '2027-01-23')).toBeUndefined();
  expect(waistDue(waists, '2027-01-24')).toBe(14);
  expect(waistDue(waists, '2027-02-10')).toBe(31);
});

it('says how much the waist moved since the first one', () => {
  expect(waistChange([])).toBeUndefined();
  expect(waistChange([{ date: '2027-01-10', cm: 90 }])).toBeUndefined();
  expect(
    waistChange([
      { date: '2027-01-10', cm: 90.4 },
      { date: '2027-01-24', cm: 89.9 },
      { date: '2027-02-07', cm: 89.2 },
    ]),
  ).toBe(-1.2);
});
