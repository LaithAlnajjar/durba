'use client';

import type { Food } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { change } from '@/shared/health/health';
import { handFood } from './recipe-rules';

const FIELDS = [
  { key: 'kcal', name: 'kcal', required: true },
  { key: 'protein', name: 'Protein, g', required: true },
  { key: 'carbs', name: 'Carbs, g', required: false },
  { key: 'fat', name: 'Fat, g', required: false },
  { key: 'fibre', name: 'Fibre, g', required: false },
] as const;

/** An ingredient you don't have yet, typed in per 100 g and kept as your own food. */
export function NewFood({
  name,
  onCancel,
  onSave,
}: {
  name: string;
  onCancel: () => void;
  onSave: (food: Food) => void;
}) {
  const [typed, setTyped] = useState({
    name,
    kcal: '',
    protein: '',
    carbs: '',
    fat: '',
    fibre: '',
  });
  const value = handFood(typed);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!value) return;
    const id = crypto.randomUUID();
    change({ kind: 'food', id, value });
    onSave({ ...value, id });
  }

  return (
    <form onSubmit={save} className="health-card flex flex-col gap-3">
      <h3>A new food</h3>
      <label>
        <span className="health-label">Name</span>
        <input
          value={typed.name}
          maxLength={80}
          onChange={(e) => setTyped({ ...typed, name: e.target.value })}
        />
      </label>
      <p className="health-note">What 100 g of it gives, raw, from its packet or a search.</p>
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
      <div className="flex gap-2">
        <button type="button" className="health-plain" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="health-plain" disabled={!value}>
          Add it
        </button>
      </div>
    </form>
  );
}
