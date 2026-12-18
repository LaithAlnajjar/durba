'use client';

import type { HealthLog } from '@lt/shared';
import { tidy } from '@/shared/health/units';
import { dayText, GOAL_NAMES, pastPhases } from './goal-rules';

/** Phases that are over: how long, how the trend weight moved, and the main lifts (G3). */
export function PastPhases({ log, today }: { log: HealthLog; today: string }) {
  const past = pastPhases(log, today);
  if (past.length === 0) return null;
  return (
    <section>
      <h2 className="mb-2">Old phases</h2>
      <ul className="flex flex-col gap-3">
        {past.map(({ phase, end, days, kgChange, lifts }) => (
          <li key={phase.id} className="health-card">
            <h3 className="font-semibold">{GOAL_NAMES[phase.goal]}</h3>
            <p className="health-note">
              {dayText(phase.start)} to {dayText(end)}, {weeksText(days)}
            </p>
            <p className="mt-1">
              {kgChange === undefined
                ? 'Not enough weigh-ins to tell how the weight moved.'
                : `Trend weight ${kgText(kgChange)}.`}
            </p>
            {lifts.length > 0 && (
              <ul className="mt-2">
                {lifts.map((lift) => (
                  <li key={lift.exerciseId} className="flex justify-between gap-3">
                    <span>{lift.name}</span>
                    <span className="tabular-nums">
                      {tidy(lift.from)} → {tidy(lift.to)} {lift.unit}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <p className="health-note mt-2">
        Lifts are the estimated one-rep max, first time against last.
      </p>
    </section>
  );
}

const weeksText = (days: number) =>
  days < 14 ? `${days} day${days === 1 ? '' : 's'}` : `${Math.round(days / 7)} weeks`;

function kgText(kg: number) {
  const by = Math.abs(kg).toFixed(1);
  if (by === '0.0') return 'stayed the same';
  return `${kg < 0 ? 'down' : 'up'} ${by} kg`;
}
