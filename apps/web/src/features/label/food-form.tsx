'use client';

import type { Food, FoodInput } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { labelFood, numberOf, numbersOf, type Typed } from './label-rules';

const OTHERS = [
  { key: 'protein', name: 'Protein, g', required: true },
  { key: 'carbs', name: 'Carbs, g', required: false },
  { key: 'fat', name: 'Fat, g', required: false },
  { key: 'fibre', name: 'Fibre, g', required: false },
] as const;

const PRESSED = 'health-plain aria-pressed:!bg-[var(--ink)] aria-pressed:!text-[var(--page)]';

/**
 * A food's numbers as the label prints them, read from a photo to check, or typed in by hand. The
 * label can give them per 100 g or per serving, in kcal or kJ; they are saved per 100 g in kcal.
 */
export function FoodForm({
  start,
  barcode,
  source,
  servings,
  onSave,
}: {
  start: Typed;
  barcode: string | null;
  source: 'label' | 'own';
  servings: Food['servings'];
  onSave: (food: FoodInput) => void;
}) {
  const [typed, setTyped] = useState(start);
  const set = (next: Partial<Typed>) => setTyped({ ...typed, ...next });
  const per100g = numbersOf(typed);
  const food = labelFood(typed, { barcode, source, servings });
  const filled =
    numberOf(typed.energy) !== undefined &&
    numberOf(typed.protein) !== undefined &&
    (typed.per === '100g' || numberOf(typed.servingGrams) !== undefined);

  function save(event: FormEvent) {
    event.preventDefault();
    if (food) onSave(food);
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <label>
        <span className="health-label">Name</span>
        <input value={typed.name} maxLength={80} onChange={(e) => set({ name: e.target.value })} />
      </label>
      <label>
        <span className="health-label">
          Brand <span className="health-note font-normal">if any</span>
        </span>
        <input
          value={typed.brand}
          maxLength={80}
          onChange={(e) => set({ brand: e.target.value })}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="health-label">The numbers are for</legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={PRESSED}
            aria-pressed={typed.per === '100g'}
            onClick={() => set({ per: '100g' })}
          >
            100 g
          </button>
          <button
            type="button"
            className={PRESSED}
            aria-pressed={typed.per === 'serving'}
            onClick={() => set({ per: 'serving' })}
          >
            One serving
          </button>
        </div>
      </fieldset>
      {typed.per === 'serving' && (
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="health-label">Serving</span>
            <input
              value={typed.servingName}
              maxLength={80}
              onChange={(e) => set({ servingName: e.target.value })}
            />
          </label>
          <label>
            <span className="health-label">It weighs, g</span>
            <input
              inputMode="decimal"
              value={typed.servingGrams}
              onChange={(e) => set({ servingGrams: e.target.value })}
            />
          </label>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="label-energy" className="health-label text-[var(--kcal-text)]">
            Energy
          </label>
          <div className="flex gap-1">
            <input
              id="label-energy"
              inputMode="decimal"
              className="min-w-0"
              value={typed.energy}
              onChange={(e) => set({ energy: e.target.value })}
            />
            <button
              type="button"
              className="health-text shrink-0 rounded-[0.875rem] bg-[var(--control)] px-3"
              aria-label={`In ${typed.unit}. Switch to ${typed.unit === 'kcal' ? 'kJ' : 'kcal'}`}
              onClick={() => set({ unit: typed.unit === 'kcal' ? 'kJ' : 'kcal' })}
            >
              {typed.unit}
            </button>
          </div>
        </div>
        {OTHERS.map(({ key, name, required }) => (
          <label key={key}>
            <span
              className="health-label"
              style={key === 'protein' ? { color: 'var(--protein-text)' } : undefined}
            >
              {name} {!required && <span className="health-note font-normal">optional</span>}
            </span>
            <input
              inputMode="decimal"
              value={typed[key]}
              onChange={(e) => set({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>

      <p className="health-note tabular-nums" aria-live="polite">
        {per100g
          ? `100 g gives ${per100g.kcal} kcal and ${per100g.protein} g protein.`
          : filled
            ? 'These can’t all be right for 100 g. Check the serving weight and the unit.'
            : 'Energy and protein are needed; the rest if the label says.'}
      </p>
      <button
        type="submit"
        className="health-main !bg-[var(--ink)] !text-[var(--page)]"
        disabled={!food}
      >
        Save as my food
      </button>
    </form>
  );
}
