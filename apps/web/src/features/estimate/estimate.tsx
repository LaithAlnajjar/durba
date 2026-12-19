'use client';

import { type FoodEntryInput, type Meal, type MealSize, mealSizes } from '@lt/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GuessArt } from '@/shared/health/art';
import { localDate, mealsOn, whenEaten } from '@/shared/health/fasting-rules';
import { change, useHealth } from '@/shared/health/health';
import { SignUpTo } from '@/shared/sign-in-link';
import { isVisitor } from '@/shared/visitor';
import { Describe } from './describe';
import { mealAt, sizesOf } from './size-rules';

/** Where the meal goes: from the address, from the entry being described, or from the clock. */
interface Where {
  date: string;
  meal: Meal;
  /** The entry it replaces, when a meal saved by size is described later. */
  id: string | undefined;
  loggedAt: string | undefined;
  description: string;
}

/** Whether a meal can be estimated here: `offline` is no signal, `not-set-up` is no key on the server. */
export type Available = 'checking' | 'yes' | 'not-set-up' | 'offline';

const DAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const mealText = (meal: string) => meal.charAt(0).toUpperCase() + meal.slice(1);
/** "lunches", "dinners", "snacks". */
const mealsText = (meal: Meal) =>
  meal === 'snacks' ? meal : meal.endsWith('ch') ? `${meal}es` : `${meal}s`;

/**
 * A meal that couldn't be weighed (F6, F7): estimated from a photo or a few words, or saved as small,
 * normal or big. Opened as `/health/food/estimate?date=…&meal=…`, or `?entry=…` to describe one saved by size.
 */
export function EstimateMeal() {
  const { state, log } = useHealth();
  const router = useRouter();
  const [where, setWhere] = useState<Where>();
  const [available, setAvailable] = useState<Available>('checking');

  useEffect(() => {
    if (state !== 'ready' || where) return;
    const params = new URLSearchParams(window.location.search);
    const entry = log.foodEntries.find((e) => e.id === params.get('entry'));
    if (entry) {
      setWhere({
        date: entry.date,
        meal: entry.meal,
        id: entry.id,
        loggedAt: entry.loggedAt,
        description: entry.estimate?.description ?? '',
      });
      return;
    }
    const now = new Date();
    const eaten = whenEaten(log, now);
    const date = params.get('date')?.match(/^\d{4}-\d{2}-\d{2}$/) ? params.get('date') : null;
    const day = date ?? eaten.date;
    const meals = mealsOn(log, day);
    const asked = meals.find((m) => m === params.get('meal'));
    const meal = asked ?? (date ? undefined : eaten.meal) ?? mealAt(meals, now.getHours());
    setWhere({ date: day, meal, id: undefined, loggedAt: undefined, description: '' });
  }, [state, log, where]);

  useEffect(() => {
    if (isVisitor()) return;
    fetch('/api/health/estimates/ready', { signal: AbortSignal.timeout(10_000) })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const { ready } = (await response.json()) as { ready: boolean };
        setAvailable(ready ? 'yes' : 'not-set-up');
      })
      .catch(() => setAvailable('offline'));
  }, []);

  const back = `/food${where ? `?date=${where.date}` : ''}`;

  function save(entry: Omit<FoodEntryInput, 'date' | 'meal' | 'loggedAt'>) {
    if (!where) return;
    const value = {
      ...entry,
      date: where.date,
      meal: where.meal,
      loggedAt: where.loggedAt ?? new Date().toISOString(),
    };
    change({ kind: 'food-entry', id: where.id ?? crypto.randomUUID(), value });
    router.push(back);
  }

  return (
    <main
      id="main"
      aria-busy={state === 'loading'}
      className="health-page health-grid !gap-x-10 gap-y-5"
      data-side
    >
      <header className="health-top !pb-0">
        <h1>Estimate a meal</h1>
        <Link href={back} className="health-text text-muted">
          Cancel
        </Link>
      </header>
      {state === 'visitor' && (
        <SignUpTo health>estimate meals from a photo or a few words, and keep them</SignUpTo>
      )}
      {state === 'offline' && (
        <p>Your food can’t be loaded. Connect once, and from then on this works offline.</p>
      )}
      {state === 'ready' && where && (
        <>
          <div className="health-col !gap-5">
            <WhereLine
              where={where}
              meals={mealsOn(log, where.date)}
              onMeal={(meal) => setWhere({ ...where, meal })}
            />
            {available === 'yes' && (
              <Describe
                key={where.id}
                description={where.description}
                onOffline={() => setAvailable('offline')}
                onNotSetUp={() => setAvailable('not-set-up')}
                onSave={save}
              />
            )}
            {available === 'not-set-up' && (
              <p className="health-note">
                Estimating from a photo or a description isn’t set up yet. Save it by size for now.
              </p>
            )}
            {available === 'offline' && (
              <p className="health-note">
                No signal. Save it by size now, and describe it later from the food log.
              </p>
            )}
          </div>
          <div className="health-col" data-card>
            <GuessArt className="est-art" />
            <BySize meal={where.meal} onSave={save} />
          </div>
        </>
      )}
    </main>
  );
}

function WhereLine({
  where,
  meals,
  onMeal,
}: {
  where: Where;
  meals: Meal[];
  onMeal: (meal: Meal) => void;
}) {
  const today = localDate(new Date());
  return (
    <div className="flex items-center gap-3">
      <label className="flex-1">
        <span className="sr-only">Meal</span>
        <select value={where.meal} onChange={(e) => onMeal(e.target.value as Meal)}>
          {(meals.includes(where.meal) ? meals : [where.meal, ...meals]).map((m) => (
            <option key={m} value={m}>
              {mealText(m)}
            </option>
          ))}
        </select>
      </label>
      <span className="text-muted" suppressHydrationWarning>
        {where.date === today ? 'Today' : DAY.format(new Date(where.date))}
      </span>
    </div>
  );
}

/** Small, normal or big, from your own past meals of this kind (F7). Always there, even offline. */
function BySize({
  meal,
  onSave,
}: {
  meal: Meal;
  onSave: (entry: Omit<FoodEntryInput, 'date' | 'meal' | 'loggedAt'>) => void;
}) {
  const { log } = useHealth();
  const { from, sizes } = sizesOf(log.foodEntries, meal);
  const save = (size: MealSize) =>
    onSave({
      name: `${mealText(size)} ${meal}`,
      foodId: null,
      grams: null,
      nutrients: sizes[size],
      estimate: null,
      size,
    });
  return (
    <section className="flex flex-col gap-2">
      <h2>Or save it by size</h2>
      <p className="health-note">
        {from > 0
          ? `From your last ${from} ${mealsText(meal)}. You can describe it later.`
          : 'Rough numbers until you have five of these logged. You can describe it later.'}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {mealSizes.map((size) => (
          <button
            key={size}
            type="button"
            className="health-plain !min-h-16 flex-col !gap-0.5"
            onClick={() => save(size)}
          >
            {mealText(size)}
            <span className="text-sm font-normal text-[var(--kcal-text)] tabular-nums">
              {sizes[size].kcal} kcal
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
