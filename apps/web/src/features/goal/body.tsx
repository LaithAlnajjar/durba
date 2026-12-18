'use client';

import { type HealthLog, healthSettingsSchema, sexes } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { weightNow } from '@/shared/health/energy-rules';
import { ACTIVITY_LEVELS, startingEnergy } from './goal-rules';
import { saveSettings } from './settings';

type BodyValue = NonNullable<HealthLog['settings']['body']>;

/** Sex, birth year, height and activity, for the starting formula (§4), and what comes out. */
export function Body({ log, today }: { log: HealthLog; today: string }) {
  const body = log.settings.body;
  const [sex, setSex] = useState<BodyValue['sex']>(body?.sex ?? 'male');
  const [year, setYear] = useState(body ? String(body.birthYear) : '');
  const [height, setHeight] = useState(body ? String(body.heightCm) : '');
  const [activity, setActivity] = useState(body?.activity ?? 1.375);
  const [said, setSaid] = useState<string>();
  const energy = startingEnergy(log.settings, weightNow(log), today);

  function save(event: FormEvent) {
    event.preventDefault();
    const value = {
      sex,
      birthYear: Number(year),
      heightCm: Number(height.replace(',', '.')),
      activity,
    };
    const checked = healthSettingsSchema.shape.body.safeParse(value);
    if (!checked.success || !checked.data) {
      return setSaid('A birth year like 1995, and your height in cm, between 100 and 250.');
    }
    saveSettings(log, { body: checked.data });
    setSaid('Saved.');
  }

  return (
    <form onSubmit={save} className="health-card flex flex-col gap-3">
      <h2>Your body</h2>
      <p className="health-note -mt-2">
        The starting formula needs these. Your weight comes from your weigh-ins.
      </p>
      {energy && (
        <p>
          At rest you burn about <b className="tabular-nums">{energy.resting} kcal</b> a day. With
          your activity, staying the same weight takes about{' '}
          <b className="tabular-nums">{energy.maintenance} kcal</b>.
        </p>
      )}
      <div className="grid grid-cols-3 gap-3">
        <label>
          <span className="health-label">Sex</span>
          <select value={sex} onChange={(e) => setSex(e.target.value as BodyValue['sex'])}>
            {sexes.map((s) => (
              <option key={s} value={s}>
                {s === 'male' ? 'Male' : 'Female'}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="health-label">Born</span>
          <input
            inputMode="numeric"
            placeholder="1995"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </label>
        <label>
          <span className="health-label">Height, cm</span>
          <input
            inputMode="decimal"
            placeholder="175"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </label>
      </div>
      <fieldset>
        <legend className="health-label">How active you are</legend>
        {ACTIVITY_LEVELS.map((level) => (
          <label key={level.activity} className="flex min-h-11 items-center gap-3">
            <input
              type="radio"
              name="activity"
              className="!min-h-0 !w-auto !p-0 size-5 accent-[var(--ink)]"
              checked={activity === level.activity}
              onChange={() => setActivity(level.activity)}
            />
            {level.words}
          </label>
        ))}
      </fieldset>
      <button type="submit" className="health-plain">
        Save
      </button>
      <p role="status" className="health-note empty:hidden">
        {said}
      </p>
    </form>
  );
}
