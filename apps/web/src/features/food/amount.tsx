'use client';

import type { Food, HealthLog, Meal } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { KitchenScaleArt } from '@/shared/health/art';
import { localDate } from '@/shared/health/fasting-rules';
import { nutrientsOf } from '@/shared/health/food-rules';
import { change } from '@/shared/health/health';
import type { Picked } from './add-food';
import { entryOf, foodOf, usualGrams, yoursOf } from './add-rules';
import { dayText, gramsText, MEAL_NAMES, macrosText } from './text';
import { useTop } from './use-top';

/**
 * How much of a food: the grams you had last time are already there, or a serving can be tapped. A
 * found food is copied into yours when it's saved, so it works offline after (F3).
 */
export function Amount({
  picked,
  log,
  where,
  onSaved,
  onCancel,
}: {
  picked: Picked;
  log: HealthLog;
  where: { date: string; meal: Meal };
  onSaved: () => void;
  onCancel: () => void;
}) {
  useTop();
  // Found before, and used since: it's yours already.
  const [food] = useState<Food>(
    () =>
      picked.food ??
      yoursOf(picked.found, log.foods) ?? { ...foodOf(picked.found), id: crypto.randomUUID() },
  );
  const isNew = !log.foods.some((f) => f.id === food.id);
  const [text, setText] = useState(() => String(usualGrams(food, log.foodEntries)));
  const grams = Number(text.replace(',', '.'));
  const valid = grams > 0 && grams <= 10_000;
  const eaten = nutrientsOf(food.per100g, valid ? grams : 0);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    const { id, ...value } = food;
    const entry = entryOf(food, { ...where, grams }, new Date());
    change(...(isNew ? [{ kind: 'food' as const, id, value }] : []), {
      kind: 'food-entry',
      id: crypto.randomUUID(),
      value: entry,
    });
    onSaved();
  }

  return (
    <main id="main" className="health-split">
      <div>
        <header className="health-top">
          <h1 className="min-w-0 break-words">{food.name}</h1>
          <button type="button" className="health-text" onClick={onCancel}>
            Back
          </button>
        </header>
        <form onSubmit={save} className="flex flex-col gap-4">
          <p className="health-note -mt-2">
            {[food.brand, `${food.per100g.kcal} kcal / 100 g`].filter(Boolean).join(' · ')}
          </p>
          <label>
            <span className="health-label">Grams</span>
            <input
              inputMode="decimal"
              className="!text-2xl font-semibold tabular-nums"
              value={text}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          {food.servings.length > 0 && (
            <div className="food-meals">
              {food.servings.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  aria-pressed={grams === s.grams}
                  onClick={() => setText(String(s.grams))}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
          <section className="health-card" aria-label="What it gives">
            <p className="food-numbers !text-xl">
              <span className="food-kcal">{eaten.kcal} kcal</span>
              <span className="food-protein">{gramsText(eaten.protein)} g protein</span>
            </p>
            <p className="health-note mt-1">{macrosText(eaten)}</p>
          </section>
          <button type="submit" className="health-main food-add" disabled={!valid}>
            Add to {MEAL_NAMES[where.meal].toLowerCase()}
            {where.date !== localDate(new Date()) && `, ${dayText(where.date, '')}`}
          </button>
        </form>
      </div>
      <aside className="health-aside">
        <KitchenScaleArt />
        <h2>Weigh it</h2>
        <p>
          Put the plate on the kitchen scale and zero it, then add the food. Grams are the most
          exact; a serving is there for when there is no scale.
        </p>
      </aside>
    </main>
  );
}
