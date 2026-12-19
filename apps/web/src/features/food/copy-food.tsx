'use client';

import type { HealthLog, Meal } from '@lt/shared';
import { meals } from '@lt/shared';
import { useState } from 'react';
import { PlateArt } from '@/shared/health/art';
import { localDate, mealsOn } from '@/shared/health/fasting-rules';
import { addNutrients } from '@/shared/health/food-rules';
import { change } from '@/shared/health/health';
import { copied, daysWithFood } from './day-rules';
import { dayText, MEAL_NAMES } from './text';
import { leave } from './use-address';
import { useTop } from './use-top';

/** Copies a meal or a whole day from another day onto this one (F9). */
export function CopyFood({
  log,
  date,
  meal,
}: {
  log: HealthLog;
  date: string;
  /** The meal to copy into, if one was chosen. Otherwise each goes to the same meal. */
  meal: string | null;
}) {
  useTop();
  const today = localDate(new Date());
  const days = daysWithFood(log.foodEntries, date);
  const [from, setFrom] = useState(days[0]);
  const into = mealsOn(log, date).find((m) => m === meal) ?? null;
  const done = () => leave({ date: date === today ? null : date });
  const entries = log.foodEntries.filter((e) => e.date === from);

  function copy(fromMeal: Meal | null) {
    if (!from) return;
    const copies = copied(log, { date: from, meal: fromMeal }, { date, meal: into }, new Date());
    change(
      ...copies.map((value) => ({ kind: 'food-entry' as const, id: crypto.randomUUID(), value })),
    );
    done();
  }

  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4">
        <header className="health-top !pb-0">
          <h1>Copy to {dayText(date, today).toLowerCase()}</h1>
          <button type="button" className="health-text" onClick={done}>
            Cancel
          </button>
        </header>
        {days.length === 0 ? (
          <p>There’s no other day with food yet.</p>
        ) : (
          <>
            <label>
              <span className="health-label">From</span>
              <select value={from} onChange={(e) => setFrom(e.target.value)}>
                {days.map((d) => (
                  <option key={d} value={d}>
                    {dayText(d, today)}
                  </option>
                ))}
              </select>
            </label>
            <ul>
              {meals
                .filter((m) => entries.some((e) => e.meal === m))
                .map((m) => {
                  const of = entries.filter((e) => e.meal === m);
                  return (
                    <li key={m}>
                      <button type="button" className="food-choice" onClick={() => copy(m)}>
                        <span className="min-w-0 flex-1">
                          <span className="block">
                            {MEAL_NAMES[m]}
                            {into && into !== m && ` → ${MEAL_NAMES[into].toLowerCase()}`}
                          </span>
                          <span className="health-note block truncate">
                            {of.map((e) => e.name).join(', ')}
                          </span>
                        </span>
                        <span className="health-note shrink-0 tabular-nums">
                          {addNutrients(of.map((e) => e.nutrients)).kcal} kcal
                        </span>
                      </button>
                    </li>
                  );
                })}
            </ul>
            <button type="button" className="health-plain" onClick={() => copy(null)}>
              Copy the whole day
            </button>
          </>
        )}
      </div>
      <aside className="health-aside">
        <PlateArt full />
        <h2>Same again</h2>
        <p>
          Pick a day, then the meals or foods to copy. Each one keeps its own numbers, so changing
          it later changes only that day.
        </p>
      </aside>
    </main>
  );
}
