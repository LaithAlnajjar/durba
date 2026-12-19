'use client';

import type { Food } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { LabelArt } from '@/shared/health/art';
import { change } from '@/shared/health/health';
import { handFood } from './add-rules';
import { back } from './use-address';
import { useTop } from './use-top';

const FIELDS = [
  { key: 'kcal', name: 'Calories, kcal', required: true },
  { key: 'protein', name: 'Protein, g', required: true },
  { key: 'carbs', name: 'Carbs, g', required: false },
  { key: 'fat', name: 'Fat, g', required: false },
  { key: 'fibre', name: 'Fibre, g', required: false },
] as const;
type Key = (typeof FIELDS)[number]['key'];

/** A food of your own: a name, calories and protein, the rest if you know it. */
export function ByHand({
  barcode,
  onSaved,
}: {
  barcode: string | null;
  onSaved: (food: Food) => void;
}) {
  useTop();
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [perServing, setPerServing] = useState(false);
  const [serving, setServing] = useState({ name: '1 serving', grams: '' });
  const [typed, setTyped] = useState<Record<Key, string>>({
    kcal: '',
    protein: '',
    carbs: '',
    fat: '',
    fibre: '',
  });
  const number = (text: string) => (text.trim() === '' ? null : Number(text.replace(',', '.')));
  const n = Object.fromEntries(FIELDS.map(({ key }) => [key, number(typed[key])])) as Record<
    Key,
    number | null
  >;
  const grams = number(serving.grams);
  const valid =
    name.trim() !== '' &&
    FIELDS.every(({ key, required }) => {
      const value = n[key];
      return value === null ? !required : value >= 0 && value <= (key === 'kcal' ? 5000 : 1000);
    }) &&
    (!perServing || (grams !== null && grams > 0 && grams <= 5000 && serving.name.trim() !== ''));

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    const value = handFood({
      name,
      brand,
      barcode,
      numbers: {
        kcal: n.kcal ?? 0,
        protein: n.protein ?? 0,
        carbs: n.carbs ?? 0,
        fat: n.fat ?? 0,
        fibre: n.fibre,
      },
      serving: perServing ? { name: serving.name.trim(), grams: grams ?? 100 } : null,
    });
    const id = crypto.randomUUID();
    change({ kind: 'food', id, value });
    onSaved({ ...value, id });
  }

  return (
    <main id="main" className="health-split">
      <div>
        <header className="health-top">
          <h1>Add by hand</h1>
          <button type="button" className="health-text" onClick={() => back({ add: true })}>
            Back
          </button>
        </header>
        <form onSubmit={save} className="flex flex-col gap-4">
          <label>
            <span className="health-label">Name</span>
            <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            <span className="health-label">
              Brand <span className="health-note font-normal">if any</span>
            </span>
            <input value={brand} maxLength={80} onChange={(e) => setBrand(e.target.value)} />
          </label>
          {barcode && <p className="health-note">Saved under barcode {barcode}.</p>}
          <fieldset className="food-meals">
            <legend className="health-label">The numbers are for</legend>
            <button type="button" aria-pressed={!perServing} onClick={() => setPerServing(false)}>
              100 g
            </button>
            <button type="button" aria-pressed={perServing} onClick={() => setPerServing(true)}>
              One serving
            </button>
          </fieldset>
          {perServing && (
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="health-label">Serving</span>
                <input
                  value={serving.name}
                  maxLength={80}
                  onChange={(e) => setServing({ ...serving, name: e.target.value })}
                />
              </label>
              <label>
                <span className="health-label">It weighs, g</span>
                <input
                  inputMode="decimal"
                  value={serving.grams}
                  onChange={(e) => setServing({ ...serving, grams: e.target.value })}
                />
              </label>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map(({ key, name: label, required }) => (
              <label key={key}>
                <span className="health-label">
                  {label} {!required && <span className="health-note font-normal">optional</span>}
                </span>
                <input
                  inputMode="decimal"
                  value={typed[key]}
                  onChange={(e) => setTyped({ ...typed, [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <button type="submit" className="health-main food-add" disabled={!valid}>
            Save and choose how much
          </button>
        </form>
      </div>
      <aside className="health-aside">
        <LabelArt />
        <h2>From the packet</h2>
        <p>
          Most labels give the numbers per 100 g. Calories and protein matter most; carbs, fat and
          fibre are shown but are not targets.
        </p>
      </aside>
    </main>
  );
}
