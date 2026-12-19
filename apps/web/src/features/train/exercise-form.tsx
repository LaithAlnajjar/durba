'use client';

import {
  type Equipment,
  type Exercise,
  type ExerciseInput,
  equipment,
  exerciseInputSchema,
  muscles,
  weightUnits,
} from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { BarArt } from '@/shared/health/art';
import { muscleNames, usualStep } from '@/shared/health/exercises';
import { change } from '@/shared/health/health';
import { useTop } from './use-top';

const EQUIPMENT: Record<Equipment, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbells',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Body weight',
};

/** Changes an exercise. With `onSave` it hands it back, instead of saving it. */
export function ExerciseForm({
  exercise,
  onSave,
  onClose,
}: {
  exercise: Exercise;
  onSave?: (exercise: Exercise) => void;
  onClose: () => void;
}) {
  useTop();
  const { id, ...before } = exercise;
  const [value, setValue] = useState<ExerciseInput>(before);
  const [wrong, setWrong] = useState(false);
  const set = (next: Partial<ExerciseInput>) => setValue({ ...value, ...next });
  /** Follows the equipment and unit, until you choose a step of your own. */
  const withStep = (next: Pick<Partial<ExerciseInput>, 'equipment' | 'unit'>) => {
    const usual = value.step === usualStep(value.equipment, value.unit);
    const both = { ...value, ...next };
    set(usual ? { ...next, step: usualStep(both.equipment, both.unit) } : next);
  };

  function save(event: FormEvent) {
    event.preventDefault();
    const checked = exerciseInputSchema.safeParse(value);
    if (!checked.success) return setWrong(true);
    if (onSave) onSave({ id, ...checked.data });
    else change({ kind: 'exercise', id, value: checked.data });
    onClose();
  }

  return (
    <main id="main" className="health-split">
      <div>
        <header className="health-top">
          <h1>{before.name}</h1>
          <button type="button" className="health-text" onClick={onClose}>
            Cancel
          </button>
        </header>
        <form onSubmit={save} className="flex flex-col gap-5">
          <label>
            <span className="health-label">Name</span>
            <input value={value.name} onChange={(e) => set({ name: e.target.value })} />
          </label>
          <fieldset>
            <legend className="health-label">Main muscles</legend>
            <div className="train-chips">
              {muscles.map((m) => {
                const on = value.muscles.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      set({
                        muscles: on ? value.muscles.filter((x) => x !== m) : [...value.muscles, m],
                      })
                    }
                  >
                    {muscleNames[m]}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="flex gap-3">
            <label className="flex-1">
              <span className="health-label">Equipment</span>
              <select
                value={value.equipment}
                onChange={(e) => withStep({ equipment: e.target.value as Equipment })}
              >
                {equipment.map((e) => (
                  <option key={e} value={e}>
                    {EQUIPMENT[e]}
                  </option>
                ))}
              </select>
            </label>
            <label className="w-24">
              <span className="health-label">Unit</span>
              <select
                value={value.unit}
                onChange={(e) => withStep({ unit: e.target.value as ExerciseInput['unit'] })}
              >
                {weightUnits.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex gap-3">
            <Field
              label={`Weight step, ${value.unit}`}
              value={value.step}
              on={(step) => set({ step })}
            />
            <Field label="Reps from" value={value.repMin} on={(repMin) => set({ repMin })} />
            <Field label="Reps to" value={value.repMax} on={(repMax) => set({ repMax })} />
          </div>
          {value.equipment === 'dumbbell' && (
            <p className="health-note">Weights are for both hands together, like in your notes.</p>
          )}
          {wrong && (
            <p role="alert" className="text-danger">
              Check the name, the step and the reps. “Reps from” can’t be more than “Reps to”.
            </p>
          )}
          <button type="submit" className="health-main">
            Save
          </button>
        </form>
      </div>
      <aside className="health-aside">
        <BarArt />
        <h2>Its own numbers</h2>
        <p>
          Each exercise keeps its unit and its smallest step in weight. When every set reaches the
          top of the rep range, the next step up is suggested.
        </p>
      </aside>
    </main>
  );
}

function Field({ label, value, on }: { label: string; value: number; on: (n: number) => void }) {
  const [typed, setTyped] = useState(String(value));
  // Follows a step that changed by itself.
  const shown = Number(typed) === value || typed === '' ? typed : String(value);
  return (
    <label className="flex flex-1 flex-col justify-end">
      <span className="health-label">{label}</span>
      <input
        inputMode="decimal"
        value={shown}
        onChange={(e) => {
          const text = e.target.value.replace(',', '.');
          setTyped(text);
          on(Number(text));
        }}
      />
    </label>
  );
}
