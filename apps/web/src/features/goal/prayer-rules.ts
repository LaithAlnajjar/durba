/**
 * Suhoor's end (Fajr) and iftar (Maghrib) for a place and a day, worked out on the phone from where
 * the sun is. The formulas are the usual ones for the sun's position (as praytimes.org uses).
 *
 * Fajr is when the sun is 18° below the horizon, as Jordan's Ministry of Awqaf and the Muslim World
 * League use. Maghrib is sunset: the sun's top edge on the horizon, 0.833° below it once the air's
 * bending of light is counted.
 */

const FAJR_ANGLE = 18;
const SUNSET_ANGLE = 0.833;
const HOUR = 3_600_000;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;
const fix = (value: number, by: number) => ((value % by) + by) % by;

/** The Julian day at 0:00 UTC of a date like `2027-02-10`. */
function julianDay(date: string): number {
  let [year, month, day] = date.split('-').map(Number) as [number, number, number];
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + b - 1524.5;
}

/** The sun's declination in degrees, and the equation of time in hours, at a Julian day. */
function sun(jd: number): { declination: number; equation: number } {
  const d = jd - 2451545;
  const g = rad(fix(357.529 + 0.98560028 * d, 360));
  const q = fix(280.459 + 0.98564736 * d, 360);
  const l = rad(fix(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360));
  const e = rad(23.439 - 0.00000036 * d);
  const rightAscension = fix(deg(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l))) / 15, 24);
  return {
    declination: deg(Math.asin(Math.sin(e) * Math.sin(l))),
    equation: q / 15 - rightAscension,
  };
}

export interface Place {
  lat: number;
  lon: number;
  /** Minutes some countries add to sunset for Maghrib, to be sure: Jordan 5, Dubai 3. */
  maghribDelay?: number;
}

/**
 * Hours after 0:00 UTC when the sun is `angle` degrees below the horizon, before noon or after it.
 * NaN when it never gets that low, as in summer far north.
 */
function sunAt(date: string, { lat, lon }: Place, angle: number, morning: boolean): number {
  const start = julianDay(date) - lon / 360;
  // Start from a rough guess and work it out twice, each time from where the sun is then.
  let hours = morning ? 5 : 18;
  for (let i = 0; i < 2; i++) {
    const { declination, equation } = sun(start + hours / 24);
    const noon = fix(12 - equation, 24);
    const cos =
      (-Math.sin(rad(angle)) - Math.sin(rad(declination)) * Math.sin(rad(lat))) /
      (Math.cos(rad(declination)) * Math.cos(rad(lat)));
    const span = deg(Math.acos(cos)) / 15;
    hours = noon + (morning ? -span : span);
  }
  return hours - lon / 15;
}

/**
 * Fajr and Maghrib on a day in a place, as moments. Where the night is too short for the sun to
 * reach 18° (London in June), Fajr is moved to 18/60 of the night before sunrise, the usual
 * "angle-based" rule.
 */
export function fastTimes(date: string, place: Place): { fajr: Date; maghrib: Date } {
  const sunrise = sunAt(date, place, SUNSET_ANGLE, true);
  const sunset = sunAt(date, place, SUNSET_ANGLE, false);
  const longest = ((24 - (sunset - sunrise)) * FAJR_ANGLE) / 60;
  let fajr = sunAt(date, place, FAJR_ANGLE, true);
  if (Number.isNaN(fajr) || sunrise - fajr > longest) fajr = sunrise - longest;
  const midnight = Date.parse(`${date}T00:00:00Z`);
  const delay = (place.maghribDelay ?? 0) * 60_000;
  return {
    fajr: new Date(midnight + fajr * HOUR),
    maghrib: new Date(midnight + sunset * HOUR + delay),
  };
}
