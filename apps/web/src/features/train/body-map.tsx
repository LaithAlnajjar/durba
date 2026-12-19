'use client';

import type { HealthLog, Muscle } from '@lt/shared';
import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import { Figure } from '@/shared/health/body';
import { muscleNames } from '@/shared/health/exercises';
import { leastTrained, muscleExercises, muscleSets, shade } from '@/shared/health/muscle-rules';
import { type Day } from '@/shared/progress/schedule';
import { go } from './use-view';

const SHADES = { none: 'var(--muscle)', some: 'var(--train-dim)', plenty: 'var(--muscle-on)' };

/** The front and back of a body, each muscle shaded by its sets in the last 7 days. */
export function BodyMap({ log, today }: { log: HealthLog; today: Day }) {
  const [chosen, setChosen] = useState<Muscle>();
  const sets = muscleSets(log.exercises, log.workouts, today);
  const fill = (m: Muscle) => SHADES[shade(sets[m])];
  const choose = (m: Muscle) => setChosen(m === chosen ? undefined : m);

  return (
    <section className="health-card">
      <h2 className="mb-2 text-base">Sets in the last 7 days</h2>
      <div className="flex items-center gap-0.5">
        <Figure
          side="front"
          fill={fill}
          chosen={chosen}
          onMuscle={choose}
          className="h-44 w-[4.25rem] flex-none min-[22.5rem]:h-56 min-[22.5rem]:w-[5.5rem] min-[56rem]:h-72 min-[56rem]:w-[7rem]"
        />
        <Figure
          side="back"
          fill={fill}
          chosen={chosen}
          onMuscle={choose}
          className="h-44 w-[4.25rem] flex-none min-[22.5rem]:h-56 min-[22.5rem]:w-[5.5rem] min-[56rem]:h-72 min-[56rem]:w-[7rem]"
        />
        <div className="min-w-0 flex-1 pl-2">
          {chosen ? (
            <Chosen
              muscle={chosen}
              sets={sets[chosen]}
              log={log}
              today={today}
              onClose={() => setChosen(undefined)}
            />
          ) : (
            <>
              <p className="health-note mb-1">Trained least</p>
              {leastTrained(sets, 4).map((m) => (
                <MuscleRow key={m} name={muscleNames[m]} sets={sets[m]} onClick={() => choose(m)} />
              ))}
            </>
          )}
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[0.9375rem]">
        {(
          [
            ['plenty', '6+ sets'],
            ['some', '1 to 5'],
            ['none', 'None'],
          ] as const
        ).map(([s, name]) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className="size-3.5 rounded-[5px]" style={{ background: SHADES[s] }} />
            {name}
          </li>
        ))}
      </ul>
      <details className="mt-2">
        <summary className="health-text flex cursor-pointer items-center gap-1 text-muted [&::-webkit-details-marker]:hidden [[open]>&>svg]:rotate-180">
          Every muscle
          <ChevronDown size={18} aria-hidden className="transition-transform" />
        </summary>
        {(Object.keys(muscleNames) as Muscle[]).map((m) => (
          <MuscleRow key={m} name={muscleNames[m]} sets={sets[m]} onClick={() => choose(m)} />
        ))}
      </details>
    </section>
  );
}

function MuscleRow({ name, sets, onClick }: { name: string; sets: number; onClick: () => void }) {
  return (
    <button
      type="button"
      className="flex min-h-9 w-full items-center justify-between border-t border-line text-left"
      onClick={onClick}
    >
      <span className="font-semibold">{name}</span>
      <span className="text-muted tabular-nums">{sets}</span>
    </button>
  );
}

function Chosen({
  muscle,
  sets,
  log,
  today,
  onClose,
}: {
  muscle: Muscle;
  sets: number;
  log: HealthLog;
  today: Day;
  onClose: () => void;
}) {
  const found = muscleExercises(muscle, log.exercises, log.workouts, today);
  return (
    <div aria-live="polite">
      <div className="flex items-start justify-between gap-2">
        <p>
          <b className="block font-semibold">{muscleNames[muscle]}</b>
          <span className="health-note">{sets === 1 ? '1 set' : `${sets} sets`}</span>
        </p>
        <button type="button" aria-label="Close" className="-m-2 p-2 text-muted" onClick={onClose}>
          <X size={18} aria-hidden />
        </button>
      </div>
      {found.length === 0 && <p className="health-note mt-1">None this week.</p>}
      {found.map(({ exercise, sets: n }) => (
        <button
          key={exercise.id}
          type="button"
          className="flex min-h-9 w-full items-center justify-between gap-2 border-t border-line text-left text-[0.9375rem]"
          onClick={() => go({ show: 'exercise', id: exercise.id })}
        >
          <span>{exercise.name}</span>
          <span className="text-muted tabular-nums">{n}</span>
        </button>
      ))}
    </div>
  );
}
