import { expect, it } from 'vitest';
import { fastTimes, type Place } from './prayer-rules';

/** The minutes between a moment and a clock time like `17:41` on that day, in a time zone. */
function minutesOff(moment: Date, zone: string, expected: string) {
  const [h, m] = moment
    .toLocaleTimeString('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit' })
    .split(':')
    .map(Number) as [number, number];
  const [eh, em] = expected.split(':').map(Number) as [number, number];
  return Math.abs(h * 60 + m - (eh * 60 + em));
}

function expectTimes(place: Place, zone: string, times: [string, string, string][]) {
  for (const [date, fajr, maghrib] of times) {
    const found = fastTimes(date, place);
    expect(minutesOff(found.fajr, zone, fajr), `Fajr on ${date}`).toBeLessThanOrEqual(3);
    expect(minutesOff(found.maghrib, zone, maghrib), `Maghrib on ${date}`).toBeLessThanOrEqual(3);
  }
}

// Published times from Jordan's Ministry of Awqaf method (Fajr 18°, Maghrib sunset + 5 min), as
// AlAdhan gives them.
it('matches the published times in Amman', () => {
  expectTimes({ lat: 31.9539, lon: 35.9106, maghribDelay: 5 }, 'Asia/Amman', [
    ['2026-12-21', '06:05', '17:41'],
    ['2027-02-10', '06:01', '18:23'],
    ['2027-03-09', '05:34', '18:45'],
    ['2027-06-21', '03:51', '19:50'],
  ]);
});

// Dubai's own method: Fajr 18.2°, Maghrib sunset + 3 min.
it('matches the published times in Dubai', () => {
  expectTimes({ lat: 25.2048, lon: 55.2708, maghribDelay: 3 }, 'Asia/Dubai', [
    ['2026-12-21', '05:37', '17:37'],
    ['2027-02-10', '05:39', '18:12'],
    ['2027-03-09', '05:18', '18:28'],
    ['2027-06-21', '03:59', '19:15'],
  ]);
});

// Muslim World League, with the angle-based rule for the short nights of summer.
it('still gives a Fajr where the sun never gets 18° low', () => {
  expectTimes({ lat: 51.5074, lon: -0.1278 }, 'Europe/London', [
    ['2026-12-21', '05:59', '15:53'],
    ['2027-06-21', '02:31', '21:21'],
  ]);
});

it('gives the day of the date asked for, far east and far west', () => {
  const tokyo = fastTimes('2027-02-10', { lat: 35.68, lon: 139.69 });
  expect(tokyo.fajr < tokyo.maghrib).toBe(true);
  expect(tokyo.fajr.toLocaleDateString('en-CA', { timeZone: 'Asia/Tokyo' })).toBe('2027-02-10');
  const la = fastTimes('2027-02-10', { lat: 34.05, lon: -118.24 });
  expect(la.maghrib.toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' })).toBe(
    '2027-02-10',
  );
});
