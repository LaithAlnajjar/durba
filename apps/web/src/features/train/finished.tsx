'use client';

import type { HealthLog, Workout } from '@lt/shared';
import { GymArt } from '@/shared/health/art';
import { improvements } from '@/shared/health/progression-rules';
import { repsText, weightText } from '@/shared/health/text';
import { Sending } from './sending';
import { useTop } from './use-top';

/** After a workout: what went up. */
export function Finished({
  workout,
  planned,
  log,
  onBack,
  onClose,
}: {
  workout: Workout;
  /** How many exercises there were, done or not. */
  planned: number;
  log: HealthLog;
  onBack: () => void;
  onClose: () => void;
}) {
  useTop();
  const earlier = log.workouts.filter((w) => w.startedAt < workout.startedAt);
  const better = improvements(workout, earlier);
  const nameOf = (id: string) => log.exercises.find((e) => e.id === id)?.name;
  const done = workout.exercises.length;
  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4 pt-6">
        <h1>
          {workout.name}
          {done < planned ? `, ${done} of ${planned} done` : ' done'}
        </h1>
        {better.length > 0 ? (
          <section className="health-card">
            <h2 className="mb-1">Better than last time</h2>
            <ul>
              {better.map(({ now, before, by }) => (
                <li
                  key={now.exerciseId}
                  className="flex min-h-11 items-center justify-between gap-3 border-t border-line first:border-0"
                >
                  <span className="font-semibold">{nameOf(now.exerciseId)}</span>
                  <span className="text-right font-semibold text-accent tabular-nums">
                    {by === 'reps'
                      ? `${repsText(before.sets)} to ${repsText(now.sets)}`
                      : `${heaviest(before)} to ${heaviest(now)}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p>
            {earlier.length > 0
              ? 'Logged. Nothing went up this time, and that’s normal.'
              : 'Logged. Next time you’ll see these numbers to beat.'}
          </p>
        )}
        <button type="button" className="health-main" onClick={onClose}>
          Done
        </button>
        <button type="button" className="health-text self-center" onClick={onBack}>
          Back to the workout
        </button>
        <Sending />
      </div>
      <aside className="health-aside">
        <GymArt />
        <h2>See you next time</h2>
        <p>Today’s numbers are saved. Next time they are already there to beat.</p>
      </aside>
    </main>
  );
}

const heaviest = ({ sets, unit }: Workout['exercises'][number]) =>
  weightText(Math.max(...sets.map((s) => s.weight ?? 0)), unit);
