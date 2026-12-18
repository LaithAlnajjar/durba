'use client';

import type { WeightUnit } from '@lt/shared';
import { useState } from 'react';
import type { HistoryPoint } from '@/shared/health/records-rules';
import { tidy } from '@/shared/health/units';

const WIDTH = 320;
const HEIGHT = 150;
const LEFT = 34;
const TOP = 10;
const BOTTOM = 22;
const DAY_MONTH = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

/**
 * One line: the estimated one-rep max of each day, or the most reps for an exercise without weight.
 * Tap or slide along it to read a day. The list under it has every number too.
 */
export function ProgressChart({ points, unit }: { points: HistoryPoint[]; unit: WeightUnit }) {
  const [chosen, setChosen] = useState<number>();
  const withWeight = points.some((p) => p.oneRepMax !== undefined);
  const values = points.map((p) => (withWeight ? (p.oneRepMax ?? 0) : (p.best.reps ?? 0)));
  const times = points.map((p) => Date.parse(p.startedAt));
  if (points.length === 0) return null;

  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const [low = 0, high = 1] = [ticks[0], ticks.at(-1)];
  const [first = 0, last = 0] = [times[0], times.at(-1)];
  const x = (t: number) =>
    LEFT + (last === first ? 0.5 : (t - first) / (last - first)) * (WIDTH - LEFT - 6);
  const y = (v: number) => TOP + (1 - (v - low) / (high - low || 1)) * (HEIGHT - TOP - BOTTOM);
  const shown = chosen ?? points.length - 1;
  const point = points[shown];
  const line = points
    .map((_, i) => `${i ? 'L' : 'M'}${x(times[i] ?? 0)} ${y(values[i] ?? 0)}`)
    .join('');

  function pick(clientX: number, box: DOMRect) {
    const at = ((clientX - box.left) / box.width) * WIDTH;
    const nearest = times.reduce(
      (best, t, i) => (Math.abs(x(t) - at) < Math.abs(x(times[best] ?? 0) - at) ? i : best),
      0,
    );
    setChosen(nearest);
  }

  return (
    <figure>
      <figcaption className="health-note">
        {withWeight ? `Estimated one-rep max, ${unit}` : 'Most reps in a set'}
      </figcaption>
      {point && (
        <p className="mb-1 min-h-6 tabular-nums" aria-live="polite">
          <b className="font-semibold">
            {withWeight ? `${Math.round(values[shown] ?? 0)} ${unit}` : `${values[shown]} reps`}
          </b>
          <span className="text-muted">
            {' '}
            on {DAY_MONTH.format(new Date(point.startedAt))}
            {withWeight &&
              point.best.weight !== null &&
              `, from ${point.best.weight} × ${point.best.reps}`}
          </span>
        </p>
      )}
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block w-full touch-pan-y select-none"
          aria-hidden="true"
          onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerMove={(e) =>
            e.buttons > 0 || e.pointerType === 'mouse'
              ? pick(e.clientX, e.currentTarget.getBoundingClientRect())
              : undefined
          }
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={LEFT} x2={WIDTH} y1={y(t)} y2={y(t)} stroke="var(--line)" />
              <text x={LEFT - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
                {t}
              </text>
            </g>
          ))}
          <text x={LEFT} y={HEIGHT - 4} fontSize="11" fill="var(--muted)">
            {DAY_MONTH.format(first)}
          </text>
          {last !== first && (
            <text x={WIDTH - 6} y={HEIGHT - 4} textAnchor="end" fontSize="11" fill="var(--muted)">
              {DAY_MONTH.format(last)}
            </text>
          )}
          {point && (
            <line
              x1={x(times[shown] ?? 0)}
              x2={x(times[shown] ?? 0)}
              y1={TOP}
              y2={HEIGHT - BOTTOM}
              stroke="var(--muted)"
              strokeDasharray="2 3"
            />
          )}
          <path
            d={line}
            fill="none"
            stroke="var(--train-text)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {points.map((p, i) => (
            <circle
              key={p.startedAt}
              cx={x(times[i] ?? 0)}
              cy={y(values[i] ?? 0)}
              r={i === shown ? 6 : 4}
              fill="var(--train-text)"
              stroke="var(--raised)"
              strokeWidth="2"
            />
          ))}
        </svg>
        {points.length > 1 && (
          <input
            type="range"
            className="sr-only"
            aria-label="Day to read"
            min={0}
            max={points.length - 1}
            value={shown}
            aria-valuetext={point && DAY_MONTH.format(new Date(point.startedAt))}
            onChange={(e) => setChosen(Number(e.target.value))}
          />
        )}
      </div>
    </figure>
  );
}

/** Round numbers for about three lines, from below the lowest value to above the highest. */
function niceTicks(min: number, max: number): number[] {
  const range = Math.max(max - min, max * 0.1, 1);
  const rough = range / 2;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * power >= rough) ?? 10) * power;
  const from = Math.floor(min / step) * step;
  const ticks = [];
  for (let t = from; t < max + step; t += step) ticks.push(tidy(t));
  return ticks;
}
