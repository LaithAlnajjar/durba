'use client';

import type { HealthLog, HealthSettings } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import { fastTimes } from './prayer-rules';
import { saveSettings } from './settings';

type City = NonNullable<HealthSettings['city']>;

/** The cities to pick from, with their time zone, and the minutes their country adds for Maghrib. */
const CITIES: { name: string; lat: number; lon: number; zone: string; maghribDelay?: number }[] = [
  { name: 'Amman', lat: 31.9539, lon: 35.9106, zone: 'Asia/Amman', maghribDelay: 5 },
  { name: 'Irbid', lat: 32.5556, lon: 35.85, zone: 'Asia/Amman', maghribDelay: 5 },
  { name: 'Zarqa', lat: 32.0728, lon: 36.088, zone: 'Asia/Amman', maghribDelay: 5 },
  { name: 'Aqaba', lat: 29.5321, lon: 35.0063, zone: 'Asia/Amman', maghribDelay: 5 },
  { name: 'Jerusalem', lat: 31.7683, lon: 35.2137, zone: 'Asia/Jerusalem' },
  { name: 'Damascus', lat: 33.5138, lon: 36.2765, zone: 'Asia/Damascus' },
  { name: 'Beirut', lat: 33.8938, lon: 35.5018, zone: 'Asia/Beirut' },
  { name: 'Cairo', lat: 30.0444, lon: 31.2357, zone: 'Africa/Cairo' },
  { name: 'Riyadh', lat: 24.7136, lon: 46.6753, zone: 'Asia/Riyadh' },
  { name: 'Jeddah', lat: 21.4858, lon: 39.1925, zone: 'Asia/Riyadh' },
  { name: 'Mecca', lat: 21.4225, lon: 39.8262, zone: 'Asia/Riyadh' },
  { name: 'Medina', lat: 24.5247, lon: 39.5692, zone: 'Asia/Riyadh' },
  { name: 'Dubai', lat: 25.2048, lon: 55.2708, zone: 'Asia/Dubai', maghribDelay: 3 },
  { name: 'Doha', lat: 25.2854, lon: 51.531, zone: 'Asia/Qatar' },
  { name: 'Kuwait City', lat: 29.3759, lon: 47.9774, zone: 'Asia/Kuwait' },
  { name: 'Baghdad', lat: 33.3152, lon: 44.3661, zone: 'Asia/Baghdad' },
  { name: 'Istanbul', lat: 41.0082, lon: 28.9784, zone: 'Europe/Istanbul' },
  { name: 'London', lat: 51.5074, lon: -0.1278, zone: 'Europe/London' },
  { name: 'Berlin', lat: 52.52, lon: 13.405, zone: 'Europe/Berlin' },
];
const ELSEWHERE = 'Somewhere else';

/** A city of the list, found by the name saved, so summer time comes from its own time zone. */
const listed = (city: City) =>
  CITIES.find((c) => c.name === city.name && c.lat === city.lat && c.lon === city.lon);

/** Minutes from UTC in a time zone at a moment. */
function offsetIn(zone: string, at: Date) {
  const text =
    new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  const [, sign, hours, minutes] = /([+-])(\d\d):(\d\d)/.exec(text) ?? [];
  if (!sign) return 0;
  return (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
}

/** A moment as the clock in the city shows it, like "17:41". */
function clock(moment: Date, city: City) {
  const zone = listed(city)?.zone;
  const shifted = zone ? moment : new Date(moment.getTime() + city.utcOffset * 60_000);
  return shifted.toLocaleTimeString('en-GB', {
    timeZone: zone ?? 'UTC',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Suhoor's end and iftar for your city (R7), worked out on the phone. Asks for a city first. */
export function PrayerTimes({ log, today }: { log: HealthLog; today: string }) {
  const { city } = log.settings;
  const [picking, setPicking] = useState(false);

  if (picking || !city) {
    return picking ? (
      <CityForm log={log} onDone={() => setPicking(false)} />
    ) : (
      <button type="button" className="health-text self-start" onClick={() => setPicking(true)}>
        Show suhoor and iftar times
      </button>
    );
  }

  const place = { ...city, maghribDelay: listed(city)?.maghribDelay };
  const now = new Date();
  // After iftar, the next suhoor is the one that matters.
  const todays = fastTimes(today, place);
  const tomorrow = now > todays.maghrib;
  const times = tomorrow ? fastTimes(dateOfDay(dayOfDate(today) + 1), place) : todays;
  return (
    <div>
      <p>
        {tomorrow ? 'Tomorrow' : 'Today'} in {city.name}: suhoor ends at{' '}
        <b className="tabular-nums">{clock(times.fajr, city)}</b>, iftar at{' '}
        <b className="tabular-nums">{clock(times.maghrib, city)}</b>.
      </p>
      <p className="health-note">
        Worked out from the sun: Fajr at 18° below the horizon, Maghrib at sunset
        {place.maghribDelay ? ` and ${place.maghribDelay} minutes, as published there` : ''}. Your
        mosque’s times may differ by a minute or two.{' '}
        <button type="button" className="health-text !min-h-0" onClick={() => setPicking(true)}>
          Change city
        </button>
      </p>
    </div>
  );
}

/** One of the built-in cities, or a place typed by hand. */
function CityForm({ log, onDone }: { log: HealthLog; onDone: () => void }) {
  const now = log.settings.city;
  const [choice, setChoice] = useState(now ? (listed(now)?.name ?? ELSEWHERE) : 'Amman');
  const [name, setName] = useState(now && !listed(now) ? now.name : '');
  const [lat, setLat] = useState(now && !listed(now) ? String(now.lat) : '');
  const [lon, setLon] = useState(now && !listed(now) ? String(now.lon) : '');
  const [offset, setOffset] = useState(now && !listed(now) ? String(now.utcOffset / 60) : '');

  const number = (text: string) =>
    text.trim() === '' ? Number.NaN : Number(text.replace(',', '.'));
  const typed = {
    name: name.trim() || 'My city',
    lat: number(lat),
    lon: number(lon),
    utcOffset: Math.round(number(offset) * 60),
  };
  const typedOk =
    Math.abs(typed.lat) <= 90 && Math.abs(typed.lon) <= 180 && Math.abs(typed.utcOffset) <= 840;
  const ready = choice !== ELSEWHERE || typedOk;

  function save(event: FormEvent) {
    event.preventDefault();
    const found = CITIES.find((c) => c.name === choice);
    if (found) {
      const { name, lat, lon, zone } = found;
      saveSettings(log, { city: { name, lat, lon, utcOffset: offsetIn(zone, new Date()) } });
    } else if (typedOk) {
      saveSettings(log, { city: typed });
    } else return;
    onDone();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <label>
        <span className="health-label">City for suhoor and iftar</span>
        <select value={choice} onChange={(e) => setChoice(e.target.value)}>
          {CITIES.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
          <option>{ELSEWHERE}</option>
        </select>
      </label>
      {choice === ELSEWHERE && (
        <>
          <label>
            <span className="health-label">Name</span>
            <input value={name} placeholder="My city" onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label>
              <span className="health-label">Latitude</span>
              <input
                inputMode="decimal"
                value={lat}
                placeholder="31.95"
                onChange={(e) => setLat(e.target.value)}
              />
            </label>
            <label>
              <span className="health-label">Longitude</span>
              <input
                inputMode="decimal"
                value={lon}
                placeholder="35.91"
                onChange={(e) => setLon(e.target.value)}
              />
            </label>
            <label>
              <span className="health-label">UTC +/−</span>
              <input
                inputMode="decimal"
                value={offset}
                placeholder="3"
                onChange={(e) => setOffset(e.target.value)}
              />
            </label>
          </div>
          <p className="health-note -mt-1">
            South and west are below zero. The UTC difference is in hours, like 3 or 5.5; change it
            yourself when the clocks change.
          </p>
        </>
      )}
      <div className="flex gap-3">
        <button type="submit" className="health-plain flex-1" disabled={!ready}>
          Save
        </button>
        <button type="button" className="health-plain !w-auto" onClick={onDone}>
          Cancel
        </button>
        {now && (
          <button
            type="button"
            className="health-plain !w-auto"
            onClick={() => {
              saveSettings(log, { city: null });
              onDone();
            }}
          >
            Remove
          </button>
        )}
      </div>
    </form>
  );
}
