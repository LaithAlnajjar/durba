'use client';

import type { Food, Nutrients } from '@lt/shared';
import { X } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { PotArt } from '@/shared/health/art';
import { nutrientsOf } from '@/shared/health/food-rules';
import { change, useHealth } from '@/shared/health/health';
import { NewFood } from './new-food';
import {
  findFoods,
  gramsOf,
  type Ingredient,
  PORTION,
  portionOf,
  potNumbers,
  recipeFood,
} from './recipe-rules';
import { saved as savedAs } from './use-open';

/** An ingredient being weighed: grams stay as typed until saved. */
interface Row {
  key: string;
  foodId: string;
  grams: string;
}

interface Draft {
  name: string;
  rows: Row[];
  cooked: string;
  portion: string;
}

const draftOf = (recipe: Food | undefined): Draft => ({
  name: recipe?.name ?? '',
  rows:
    recipe?.recipe?.ingredients.map((i) => ({
      key: crypto.randomUUID(),
      foodId: i.foodId,
      grams: String(i.grams),
    })) ?? [],
  cooked: recipe?.recipe ? String(recipe.recipe.cookedGrams) : '',
  portion: String(recipe ? portionOf(recipe) : PORTION),
});

/** Draft and saved recipe compared, so Save shows only when something changed. */
const sameAs = (a: Draft, b: Draft) =>
  a.name === b.name &&
  a.cooked === b.cooked &&
  a.portion === b.portion &&
  a.rows.length === b.rows.length &&
  a.rows.every((r, i) => r.foodId === b.rows[i]?.foodId && r.grams === b.rows[i]?.grams);

/**
 * One recipe: what went into the pot, what the pot weighed cooked, and what 100 g and a portion give.
 * A recipe is changed in place when cooked again, since what you logged keeps its own numbers.
 */
export function Editor({ recipe, onClose }: { recipe: Food | undefined; onClose: () => void }) {
  const { log } = useHealth();
  const [id] = useState(() => recipe?.id ?? crypto.randomUUID());
  const [draft, setDraft] = useState(() => draftOf(recipe));
  const [kept, setKept] = useState(() => draftOf(recipe));
  const [focus, setFocus] = useState<string>();
  const [cookedAgain, setCookedAgain] = useState(false);
  const cookedField = useRef<HTMLInputElement>(null);
  const stored = log.foods.find((f) => f.id === id);

  const set = (next: Partial<Draft>) => setDraft({ ...draft, ...next });
  const setRow = (key: string, grams: string) =>
    set({ rows: draft.rows.map((r) => (r.key === key ? { ...r, grams } : r)) });

  const ingredients: Ingredient[] = draft.rows.flatMap((r) => {
    const grams = gramsOf(r.grams, 50_000);
    return grams ? [{ foodId: r.foodId, grams }] : [];
  });
  const cooked = gramsOf(draft.cooked, 100_000);
  const portion = gramsOf(draft.portion, 5000) ?? PORTION;
  const numbers = potNumbers(ingredients, log.foods, cooked, portion);
  const valid =
    draft.name.trim() !== '' &&
    draft.rows.length > 0 &&
    ingredients.length === draft.rows.length &&
    draft.rows.every((r) => log.foods.some((f) => f.id === r.foodId)) &&
    cooked !== undefined &&
    gramsOf(draft.portion, 5000) !== undefined;
  const changed = !stored || !sameAs(draft, kept);

  function save() {
    if (!valid || cooked === undefined) return;
    const value = recipeFood(
      { name: draft.name, ingredients, cookedGrams: cooked, portionGrams: portion, hidden: false },
      log.foods,
    );
    change({ kind: 'food', id, value: { ...value, hidden: stored?.hidden ?? false } });
    setKept(draft);
    setCookedAgain(false);
    if (!recipe) savedAs(id);
  }

  function addIngredient(food: Food) {
    const key = crypto.randomUUID();
    set({ rows: [...draft.rows, { key, foodId: food.id, grams: '' }] });
    setFocus(key);
  }

  function cookAgain() {
    set({ cooked: '' });
    setCookedAgain(true);
    cookedField.current?.focus();
  }

  function hide(hidden: boolean) {
    if (!stored) return;
    const { id: _, ...value } = stored;
    change({ kind: 'food', id, value: { ...value, hidden } });
  }

  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-5">
        <header className="health-top !pb-0">
          <h1>{recipe ? 'Recipe' : 'New recipe'}</h1>
          <button type="button" className="health-text text-muted" onClick={onClose}>
            {changed && stored ? 'Cancel' : 'Done'}
          </button>
        </header>

        <label>
          <span className="health-label">Name</span>
          <input
            value={draft.name}
            maxLength={80}
            placeholder="Lentil soup"
            onChange={(e) => set({ name: e.target.value })}
          />
        </label>

        <section className="flex flex-col gap-2">
          <h2>What went in</h2>
          {cookedAgain && (
            <p className="health-note">
              Change what went in if it was different this time, then weigh the new pot.
            </p>
          )}
          {draft.rows.length > 0 && (
            <ul>
              {draft.rows.map((row) => {
                const food = log.foods.find((f) => f.id === row.foodId);
                const grams = gramsOf(row.grams, 50_000);
                return (
                  <li key={row.key} className="flex items-center gap-2 border-t border-line py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">
                        {food?.name ?? 'A food no longer here'}
                      </span>
                      <span className="text-sm text-[var(--kcal-text)] tabular-nums">
                        {food && grams ? `${nutrientsOf(food.per100g, grams).kcal} kcal` : ' '}
                      </span>
                    </span>
                    <label className="flex w-28 items-center gap-1">
                      <input
                        aria-label={`Grams of ${food?.name ?? 'this food'}`}
                        inputMode="decimal"
                        className="tabular-nums"
                        placeholder="–"
                        // biome-ignore lint/a11y/noAutofocus: the grams are what you type right after picking it
                        autoFocus={row.key === focus}
                        value={row.grams}
                        onChange={(e) => setRow(row.key, e.target.value)}
                      />
                      <span className="text-muted">g</span>
                    </label>
                    <button
                      type="button"
                      aria-label={`Remove ${food?.name ?? 'this food'}`}
                      className="-mr-2 grid size-11 shrink-0 place-items-center text-muted"
                      onClick={() => set({ rows: draft.rows.filter((r) => r.key !== row.key) })}
                    >
                      <X size={16} aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <AddIngredient foods={log.foods} without={id} onPick={addIngredient} />
        </section>

        <section className="flex flex-col gap-2">
          <h2>The finished pot</h2>
          <label>
            <span className="health-label">It weighs, cooked</span>
            <span className="flex items-center gap-2">
              <input
                ref={cookedField}
                inputMode="decimal"
                className="min-w-0 tabular-nums"
                placeholder="–"
                value={draft.cooked}
                onChange={(e) => set({ cooked: e.target.value })}
              />
              <span className="text-muted">g</span>
            </span>
          </label>
          <p className="health-note">
            Without the pot: weigh the empty pot once and take it off.
            {cooked && numbers.raw > 0 && (cooked < numbers.raw / 3 || cooked > numbers.raw * 4)
              ? ` That’s far from the ${numbers.raw} g that went in, so check it.`
              : ''}
          </p>
        </section>

        <Numbers
          raw={numbers.raw}
          total={numbers.total}
          per100g={numbers.per100g}
          portion={numbers.portion}
          portionText={draft.portion}
          onPortion={(text) => set({ portion: text })}
        />

        {changed ? (
          <button
            type="button"
            className="health-main !bg-[var(--ink)] !text-[var(--page)]"
            disabled={!valid}
            onClick={save}
          >
            Save recipe
          </button>
        ) : (
          <Link
            href={`/health/food?add=1&food=${id}`}
            className="health-main !bg-[var(--ink)] !text-[var(--page)]"
          >
            Log a portion
          </Link>
        )}
        {!valid && changed && (
          <p className="health-note -mt-3">
            It needs a name, the grams of each thing that went in, and the weight of the pot.
          </p>
        )}
        {stored && (
          <div className="flex flex-wrap justify-between gap-x-4">
            <button type="button" className="health-text" onClick={cookAgain}>
              Cooked it again
            </button>
            <button
              type="button"
              className="health-text text-muted"
              onClick={() => hide(!stored.hidden)}
            >
              {stored.hidden ? 'Show it again' : 'Hide this recipe'}
            </button>
          </div>
        )}
        {stored?.hidden && (
          <p className="health-note">Hidden: it doesn’t show when you add food.</p>
        )}
      </div>
      <aside className="health-aside">
        <PotArt />
        <h2>Weigh as you go</h2>
        <p>
          Zero the scale with the empty pot on it, and weigh each thing as it goes in. The cooked
          weight is what makes portions right, because water boils off.
        </p>
      </aside>
    </main>
  );
}

/** What went in, and once the pot is weighed, what 100 g and a portion give. */
function Numbers({
  raw,
  total,
  per100g,
  portion,
  portionText,
  onPortion,
}: {
  raw: number;
  total: Nutrients;
  per100g: Nutrients | undefined;
  portion: Nutrients | undefined;
  portionText: string;
  onPortion: (text: string) => void;
}) {
  return (
    <section className="health-card flex flex-col gap-3" aria-live="polite">
      <p className="health-note tabular-nums">
        {raw} g went in, {total.kcal} kcal and {total.protein} g protein in all.
      </p>
      {per100g ? (
        <>
          <div>
            <p className="tabular-nums">
              <span className="figure text-[2.75rem] text-[var(--kcal-text)]">{per100g.kcal}</span>{' '}
              <span className="font-semibold text-[var(--kcal-text)]">kcal</span>{' '}
              <span className="font-semibold text-[var(--protein-text)]">
                · {per100g.protein} g protein
              </span>
            </p>
            <p className="health-note tabular-nums">
              per 100 g · carbs {per100g.carbs} g · fat {per100g.fat} g
              {per100g.fibre !== null && ` · fibre ${per100g.fibre} g`}
            </p>
          </div>
          <div className="flex items-center gap-2 border-t border-line pt-3">
            <label className="flex items-center gap-1">
              <span className="whitespace-nowrap">A portion of</span>
              <input
                aria-label="Grams in a portion"
                inputMode="decimal"
                className="!w-20 !px-2 text-center tabular-nums"
                value={portionText}
                onFocus={(e) => e.target.select()}
                onChange={(e) => onPortion(e.target.value)}
              />
              <span>g</span>
            </label>
            {portion && (
              <span className="ml-auto text-right tabular-nums">
                <span className="block font-semibold text-[var(--kcal-text)]">
                  {portion.kcal} kcal
                </span>
                <span className="block text-sm text-[var(--protein-text)]">
                  {portion.protein} g protein
                </span>
              </span>
            )}
          </div>
        </>
      ) : (
        <p className="health-note">Weigh the finished pot to see what 100 g and a portion give.</p>
      )}
    </section>
  );
}

/** Search your own foods for the next ingredient, or add one by hand if it isn't there. */
function AddIngredient({
  foods,
  without,
  onPick,
}: {
  foods: Food[];
  without: string;
  onPick: (food: Food) => void;
}) {
  const [query, setQuery] = useState('');
  const [byHand, setByHand] = useState(false);
  const found = findFoods(foods, query, without);

  if (byHand) {
    return (
      <NewFood
        name={query}
        onCancel={() => setByHand(false)}
        onSave={(food) => {
          setByHand(false);
          setQuery('');
          onPick(food);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <label>
        <span className="sr-only">Add an ingredient</span>
        <input
          type="search"
          value={query}
          placeholder="Add an ingredient"
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {found.length > 0 && (
        <ul>
          {found.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                className="flex min-h-12 w-full items-baseline gap-2 text-left"
                onClick={() => {
                  setQuery('');
                  onPick(f);
                }}
              >
                <span className="min-w-0 flex-1 truncate">
                  {f.name}
                  {f.brand && <span className="text-muted"> · {f.brand}</span>}
                </span>
                <span className="text-sm text-muted tabular-nums">{f.per100g.kcal} kcal/100 g</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {query.trim() !== '' && found.length === 0 && (
        <p className="health-note">None of your foods are called that.</p>
      )}
      <button type="button" className="health-text self-start" onClick={() => setByHand(true)}>
        {query.trim() ? `Add “${query.trim()}” by hand` : 'Add a food by hand'}
      </button>
      <p className="health-note">
        Only your own foods are here: ones you’ve logged before, or added by hand.
      </p>
    </div>
  );
}
