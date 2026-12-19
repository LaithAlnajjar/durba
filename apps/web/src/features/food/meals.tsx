'use client';

import { type FoodEntry, type HealthLog, type Meal, meals } from '@lt/shared';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { mealsOn } from '@/shared/health/fasting-rules';
import { addNutrients } from '@/shared/health/food-rules';
import { change, signUpFirst } from '@/shared/health/health';
import { regrammed } from './day-rules';
import { gramsText, MEAL_NAMES } from './text';
import { go } from './use-address';

/** The meals of the day, with what was eaten at each. While fasting: suhoor, iftar and evening. */
export function Meals({ log, date }: { log: HealthLog; date: string }) {
  const entries = log.foodEntries.filter((e) => e.date === date);
  const usual = mealsOn(log, date);
  // Food logged at a meal the day no longer has, as when fasting was turned on later, still shows.
  const shown = meals.filter((m) => usual.includes(m) || entries.some((e) => e.meal === m));
  return (
    <div className="food-meal-list">
      {shown.map((meal) => (
        <MealCard
          key={meal}
          meal={meal}
          date={date}
          entries={entries.filter((e) => e.meal === meal)}
        />
      ))}
    </div>
  );
}

function MealCard({ meal, date, entries }: { meal: Meal; date: string; entries: FoodEntry[] }) {
  const total = addNutrients(entries.map((e) => e.nutrients));
  return (
    <section className="food-meal" aria-labelledby={`meal-${meal}`}>
      <header>
        <h2 id={`meal-${meal}`}>{MEAL_NAMES[meal]}</h2>
        {entries.length > 0 && (
          <span className="food-numbers">
            <span className="food-kcal">{total.kcal}</span>
            <span className="food-protein">{gramsText(total.protein)} g</span>
          </span>
        )}
      </header>
      <ul>
        {entries.map((entry) => (
          <EntryRow key={entry.id} entry={entry} />
        ))}
      </ul>
      <button
        type="button"
        className="health-chip mt-1 self-start"
        aria-label={`Add to ${MEAL_NAMES[meal].toLowerCase()}`}
        onClick={() => signUpFirst('log what you eat') || go({ add: true, meal, date })}
      >
        <Plus size={18} aria-hidden />
        Add
      </button>
    </section>
  );
}

/** One thing eaten. Tap it to change the grams or remove it. */
function EntryRow({ entry }: { entry: FoodEntry }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(String(entry.grams ?? ''));
  const grams = Number(text.replace(',', '.'));
  const valid = grams > 0 && grams <= 10_000;

  return (
    <li className="food-entry">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="min-w-0 flex-1">
          <span className="block truncate">{entry.name}</span>
          <span className="health-note block">
            <About entry={entry} />
          </span>
        </span>
        <span className="food-numbers">
          <span className="food-kcal">{entry.nutrients.kcal}</span>
          <span className="food-protein">{gramsText(entry.nutrients.protein)} g</span>
        </span>
      </button>
      {entry.size && (
        <Link href={`/health/food/estimate?entry=${entry.id}`} className="health-text inline-flex">
          Describe it
        </Link>
      )}
      {open && (
        <form
          className="flex items-end gap-2 pb-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            change({ kind: 'food-entry', id: entry.id, value: regrammed(entry, grams) });
            setOpen(false);
          }}
        >
          {entry.grams !== null && (
            <>
              <label className="flex-1">
                <span className="sr-only">Grams of {entry.name}</span>
                <input
                  inputMode="decimal"
                  value={text}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              <button type="submit" className="health-plain !w-auto" disabled={!valid}>
                Change
              </button>
            </>
          )}
          <button
            type="button"
            className="health-plain !w-auto"
            onClick={() => change({ kind: 'food-entry', id: entry.id, value: null })}
          >
            Remove
          </button>
        </form>
      )}
    </li>
  );
}

/** "150 g", "Estimated, 600–900 kcal", or "Big, not described yet". */
function About({ entry }: { entry: FoodEntry }) {
  if (entry.size) {
    const size = entry.size[0]?.toUpperCase() + entry.size.slice(1);
    return <>{size}, not described yet</>;
  }
  if (entry.estimate) {
    return (
      <>
        <span className="food-estimated">Estimated</span> {entry.estimate.low}–{entry.estimate.high}{' '}
        kcal
      </>
    );
  }
  return <>{entry.grams === null ? '' : `${gramsText(entry.grams)} g`}</>;
}
