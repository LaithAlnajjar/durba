'use client';

import type { Food, FoundFood, HealthLog, Meal } from '@lt/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { KitchenScaleArt } from '@/shared/health/art';
import { Empty } from '@/shared/health/empty';
import { localDate, mealsOn } from '@/shared/health/fasting-rules';
import { addTo, newFound, quickFoods, searchOwn } from './add-rules';
import { Amount } from './amount';
import { Barcode } from './barcode';
import { ByHand } from './by-hand';
import { MEAL_NAMES } from './text';
import { type Address, go, leave, replace } from './use-address';
import { useTop } from './use-top';

/** A food of yours, or one found in a search that becomes yours when you use it. */
export type Picked = { food: Food; found?: undefined } | { food?: undefined; found: FoundFood };

/**
 * Add food (F2): your recent and frequent foods first, then search, then a barcode, then by hand.
 * Opens at `/health/food?add=1`, with `&meal=…&date=…` to say where it goes.
 */
export function AddFood({ log, address }: { log: HealthLog; address: Address }) {
  useTop();
  const [now] = useState(() => new Date());
  const { date, meal } = addTo(log, now, address);
  const [picked, setPicked] = useState<Picked>();
  // Saving goes back to the day it went to.
  const done = () => leave({ date: date === localDate(now) ? null : date });
  const where = { date, meal };

  if (picked) {
    return (
      <Amount
        picked={picked}
        log={log}
        where={where}
        onSaved={done}
        onCancel={() => setPicked(undefined)}
      />
    );
  }
  if (address.step === 'barcode') {
    return <Barcode log={log} where={where} onPick={setPicked} />;
  }
  if (address.step === 'hand') {
    return <ByHand barcode={address.barcode} onSaved={(food) => setPicked({ food })} />;
  }

  return (
    <main id="main" className="health-page add-page">
      <header className="health-top !pb-0">
        <h1>Add food</h1>
        <button type="button" className="health-text" onClick={done}>
          Cancel
        </button>
      </header>
      <div className="health-col add-find">
        <MealPicker
          meals={mealsOn(log, date)}
          meal={meal}
          onPick={(m) => replace({ add: true, date: address.date, meal: m })}
        />
        <Search log={log} meal={meal} today={localDate(now)} onPick={setPicked} />
      </div>
      <div className="health-col add-other">
        <h2 className="add-other-title">Other ways</h2>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="health-plain"
            onClick={() => go({ add: true, ...where, step: 'barcode' })}
          >
            Scan a barcode
          </button>
          <button
            type="button"
            className="health-plain"
            onClick={() => go({ add: true, ...where, step: 'hand' })}
          >
            Add by hand
          </button>
        </div>
        <p className="flex flex-wrap gap-x-5">
          <Link
            href={`/health/food/estimate?${new URLSearchParams(where)}`}
            className="health-text inline-flex items-center"
          >
            Estimate a meal
          </Link>
          <Link href="/health/food/recipes" className="health-text inline-flex items-center">
            Recipes
          </Link>
        </p>
      </div>
    </main>
  );
}

function MealPicker({
  meals,
  meal,
  onPick,
}: {
  meals: Meal[];
  meal: Meal;
  onPick: (meal: Meal) => void;
}) {
  return (
    <fieldset className="food-meals">
      <legend className="sr-only">Meal</legend>
      {meals.map((m) => (
        <button key={m} type="button" aria-pressed={m === meal} onClick={() => onPick(m)}>
          {MEAL_NAMES[m]}
        </button>
      ))}
    </fieldset>
  );
}

/** Your quick foods, and then search: your own foods first, on the phone, and then online. */
function Search({
  log,
  meal,
  today,
  onPick,
}: {
  log: HealthLog;
  meal: Meal;
  today: string;
  onPick: (picked: Picked) => void;
}) {
  const [text, setText] = useState('');
  const online = useOnlineSearch(text);
  const searching = text.trim() !== '';
  const quick = quickFoods(log, meal, today);
  const yours = searchOwn(log.foods, text);
  const found = newFound(online.found, log.foods);

  return (
    <>
      {!searching && (
        <>
          <FoodList title="Often" foods={quick.frequent} onPick={(food) => onPick({ food })} />
          <FoodList title="Recent" foods={quick.recent} onPick={(food) => onPick({ food })} />
        </>
      )}
      <input
        type="search"
        aria-label="Search foods"
        placeholder="Search foods"
        enterKeyHint="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {!searching && log.foods.length === 0 && (
        <Empty art={<KitchenScaleArt />} title="Your foods will show here">
          Search for one above, or scan its barcode. Every food you use is kept, and the ones you
          eat most come first.
        </Empty>
      )}
      {searching && (
        <>
          <FoodList title="Yours" foods={yours} onPick={(food) => onPick({ food })} />
          {found.length > 0 && (
            <section>
              <h2 className="food-list-title">Found</h2>
              <ul>
                {found.map((f) => (
                  <li key={`${f.source}-${f.sourceId}`}>
                    <Choice
                      name={f.name}
                      brand={f.brand}
                      kcal={f.per100g.kcal}
                      onPick={() => onPick({ found: f })}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p role="status" className="health-note empty:hidden">
            {online.state === 'searching' && 'Searching…'}
            {online.state === 'failed' &&
              (yours.length > 0
                ? 'No connection, so only your own foods.'
                : 'Nothing of yours, and no connection to search further.')}
            {online.state === 'done' &&
              yours.length === 0 &&
              found.length === 0 &&
              'Nothing found. Try other words, or add it by hand.'}
          </p>
        </>
      )}
    </>
  );
}

/** What Open Food Facts and USDA find, a moment after you stop typing. */
function useOnlineSearch(text: string): {
  state: 'idle' | 'searching' | 'done' | 'failed';
  found: FoundFood[];
} {
  const q = text.trim();
  const [result, setResult] = useState<{ q: string; found: FoundFood[] | null }>();
  useEffect(() => {
    if (q.length < 2) return;
    const stop = new AbortController();
    const wait = setTimeout(async () => {
      try {
        const response = await fetch(`/api/health/food-search?${new URLSearchParams({ q })}`, {
          signal: AbortSignal.any([stop.signal, AbortSignal.timeout(15_000)]),
        });
        if (!response.ok) throw new Error(String(response.status));
        setResult({ q, found: (await response.json()) as FoundFood[] });
      } catch {
        if (!stop.signal.aborted) setResult({ q, found: null });
      }
    }, 400);
    return () => {
      clearTimeout(wait);
      stop.abort();
    };
  }, [q]);

  if (q.length < 2) return { state: 'idle', found: [] };
  if (result?.q !== q) return { state: 'searching', found: [] };
  return result.found ? { state: 'done', found: result.found } : { state: 'failed', found: [] };
}

function FoodList({
  title,
  foods,
  onPick,
}: {
  title: string;
  foods: Food[];
  onPick: (food: Food) => void;
}) {
  if (foods.length === 0) return null;
  return (
    <section>
      <h2 className="food-list-title">{title}</h2>
      <ul>
        {foods.map((food) => (
          <li key={food.id}>
            <Choice
              name={food.name}
              brand={food.brand}
              kcal={food.per100g.kcal}
              onPick={() => onPick(food)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Choice({
  name,
  brand,
  kcal,
  onPick,
}: {
  name: string;
  brand: string;
  kcal: number;
  onPick: () => void;
}) {
  return (
    <button type="button" className="food-choice" onClick={onPick}>
      <span className="min-w-0 flex-1">
        <span className="block truncate">{name}</span>
        {brand && <span className="health-note block truncate">{brand}</span>}
      </span>
      <span className="health-note shrink-0 tabular-nums">{kcal} kcal / 100 g</span>
    </button>
  );
}
