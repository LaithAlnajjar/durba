'use client';

import { type HealthLog, type Plan, planSchema } from '@lt/shared';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { useState } from 'react';
import { WeekArt } from '@/shared/health/art';
import { change } from '@/shared/health/health';
import { NumberField } from './number-field';
import { PickExercise } from './pick-exercise';
import { useTop } from './use-top';
import { back } from './use-view';

type PlanWorkout = Plan['workouts'][number];

/** Moves an item one place up or down. */
const move = <T,>(list: T[], from: number, by: -1 | 1): T[] => {
  const to = from + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[from], next[to]] = [next[to] as T, next[from] as T];
  return next;
};

/** The rotation: its workouts in order, their exercises and sets, and how many a week. */
export function PlanEditor({ log }: { log: HealthLog }) {
  useTop();
  const [plan, setPlan] = useState(log.plan);
  const [adding, setAdding] = useState<string>();
  const [wrong, setWrong] = useState(false);
  /** The exercise whose buttons are showing, as `workout/exercise`. */
  const [open, setOpen] = useState<string>();
  const workouts = (next: PlanWorkout[]) => setPlan({ ...plan, workouts: next });
  const workout = (id: string, next: Partial<PlanWorkout>) =>
    workouts(plan.workouts.map((w) => (w.id === id ? { ...w, ...next } : w)));
  const nameOf = (id: string) => log.exercises.find((e) => e.id === id)?.name ?? 'An exercise';

  const addingTo = plan.workouts.find((w) => w.id === adding);
  if (addingTo) {
    return (
      <PickExercise
        exercises={log.exercises}
        taken={addingTo.exercises.map((e) => e.exerciseId)}
        onPick={(e) => {
          workout(addingTo.id, {
            exercises: [...addingTo.exercises, { exerciseId: e.id, sets: 2 }],
          });
          setAdding(undefined);
        }}
        onClose={() => setAdding(undefined)}
      />
    );
  }

  function save() {
    const value = { ...plan, workouts: plan.workouts.map((w) => ({ ...w, name: w.name.trim() })) };
    const checked = planSchema.safeParse(value);
    if (!checked.success) return setWrong(true);
    change({ kind: 'plan', value: checked.data });
    back();
  }

  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4">
        <header className="health-top">
          <h1>Your plan</h1>
          <button type="button" className="health-text" onClick={() => back()}>
            Cancel
          </button>
        </header>
        <p className="health-note -mt-3">
          Train suggests the workout you did longest ago, so a missed day only moves the plan along.
        </p>

        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">Workouts a week</span>
          <NumberField
            of="weight"
            label="Workouts a week"
            value={plan.perWeek ?? plan.workouts.length}
            step={1}
            min={1}
            max={14}
            onChange={(n) => setPlan({ ...plan, perWeek: Math.round(n) })}
          />
        </div>

        {plan.workouts.map((w, i) => (
          <section key={w.id} className="health-card">
            <div className="flex items-end gap-1">
              <label className="flex-1">
                <span className="health-label">Workout {i + 1}</span>
                <input
                  value={w.name}
                  maxLength={80}
                  onChange={(e) => workout(w.id, { name: e.target.value })}
                />
              </label>
              <Icon
                label={`Move ${w.name} up`}
                disabled={i === 0}
                onClick={() => workouts(move(plan.workouts, i, -1))}
              >
                <ArrowUp size={18} aria-hidden />
              </Icon>
              <Icon
                label={`Move ${w.name} down`}
                disabled={i === plan.workouts.length - 1}
                onClick={() => workouts(move(plan.workouts, i, 1))}
              >
                <ArrowDown size={18} aria-hidden />
              </Icon>
            </div>
            <ol className="mt-2">
              {w.exercises.map((e, j) => {
                const name = nameOf(e.exerciseId);
                const key = `${w.id}/${e.exerciseId}`;
                const setSets = (sets: number) =>
                  workout(w.id, {
                    exercises: w.exercises.map((x, k) => (k === j ? { ...x, sets } : x)),
                  });
                return (
                  <li key={e.exerciseId} className="border-t border-line first:border-0">
                    <button
                      type="button"
                      aria-expanded={open === key}
                      className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
                      onClick={() => setOpen(open === key ? undefined : key)}
                    >
                      <span className="font-semibold">{name}</span>
                      <span className="flex-none text-muted">
                        {e.sets === 1 ? '1 set' : `${e.sets} sets`}
                      </span>
                    </button>
                    {open === key && (
                      <div className="-mt-1 mb-1 flex items-center gap-1">
                        <Icon
                          label={`Fewer sets of ${name}`}
                          disabled={e.sets <= 1}
                          onClick={() => setSets(e.sets - 1)}
                        >
                          −
                        </Icon>
                        <Icon
                          label={`More sets of ${name}`}
                          disabled={e.sets >= 20}
                          onClick={() => setSets(e.sets + 1)}
                        >
                          +
                        </Icon>
                        <Icon
                          label={`Move ${name} up`}
                          disabled={j === 0}
                          onClick={() => workout(w.id, { exercises: move(w.exercises, j, -1) })}
                        >
                          <ArrowUp size={18} aria-hidden />
                        </Icon>
                        <Icon
                          label={`Move ${name} down`}
                          disabled={j === w.exercises.length - 1}
                          onClick={() => workout(w.id, { exercises: move(w.exercises, j, 1) })}
                        >
                          <ArrowDown size={18} aria-hidden />
                        </Icon>
                        <span className="flex-1" />
                        <Icon
                          label={`Remove ${name}`}
                          onClick={() =>
                            workout(w.id, { exercises: w.exercises.filter((_, k) => k !== j) })
                          }
                        >
                          <X size={18} aria-hidden />
                        </Icon>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="mt-1 flex justify-between gap-3">
              <button type="button" className="health-text" onClick={() => setAdding(w.id)}>
                Add an exercise
              </button>
              <button
                type="button"
                className="health-text text-muted"
                onClick={() => workouts(plan.workouts.filter((x) => x.id !== w.id))}
              >
                Remove {w.name.trim() || 'this workout'}
              </button>
            </div>
          </section>
        ))}

        <button
          type="button"
          className="health-plain"
          onClick={() =>
            workouts([
              ...plan.workouts,
              {
                id: crypto.randomUUID(),
                name: `Workout ${plan.workouts.length + 1}`,
                exercises: [],
              },
            ])
          }
        >
          Add a workout
        </button>
        {wrong && (
          <p role="alert" className="text-danger">
            Every workout needs a name.
          </p>
        )}
        <button type="button" className="health-main" onClick={save}>
          Save the plan
        </button>
      </div>
      <aside className="health-aside">
        <WeekArt />
        <h2>A rotation</h2>
        <p>
          The plan is a list of workouts done in turn, not fixed weekdays. Start suggests the one
          you did longest ago, and a missed day just waits.
        </p>
      </aside>
    </main>
  );
}

function Icon({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className="grid size-11 flex-none place-items-center rounded-xl bg-[var(--control)] text-lg disabled:opacity-30"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
