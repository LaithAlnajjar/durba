'use client';

import { useState } from 'react';
import { dateOfDay } from '@/shared/health/days';
import { useWide } from '@/shared/health/use-wide';
import type { TrendPoint } from '@/shared/health/weight-rules';

const LEFT = 34;
const TOP = 10;
const BOTTOM = 22;
const DAY_MONTH = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const RANGES = { '8 weeks': 56, '6 months': 183, All: Number.POSITIVE_INFINITY };

/** The trend as a line, each weigh-in a small dot behind it. Tap or slide to read a day. */
export function TrendChart({ points: every }: { points: TrendPoint[] }) {
  // Wider and taller beside the numbers, so its words stay the same size.
  const wide = useWide();
  const width = wide ? 640 : 320;
  const height = wide ? 300 : 170;
  const [range, setRange] = useState<keyof typeof RANGES>('8 weeks');
  const [chosen, setChosen] = useState<number>();
  const lastDay = every.at(-1)?.day ?? 0;
  const points = every.filter((p) => p.day > lastDay - RANGES[range]);
  const first = points[0]?.day ?? 0;
  const kgs = points.flatMap((p) => [p.kg, p.trend]);
  const low = Math.floor(Math.min(...kgs));
  const high = Math.max(Math.ceil(Math.max(...kgs)), low + 1);
  const ticks = [low, (low + high) / 2, high];
  const x = (day: number) =>
    LEFT + (lastDay === first ? 0.5 : (day - first) / (lastDay - first)) * (width - LEFT - 6);
  const y = (kg: number) => TOP + (1 - (kg - low) / (high - low)) * (height - TOP - BOTTOM);
  const shown = Math.min(chosen ?? points.length - 1, points.length - 1);
  const point = points[shown];

  function pick(clientX: number, box: DOMRect) {
    const at = ((clientX - box.left) / box.width) * width;
    setChosen(
      points.reduce(
        (best, p, i) =>
          Math.abs(x(p.day) - at) < Math.abs(x(points[best]?.day ?? 0) - at) ? i : best,
        0,
      ),
    );
  }

  return (
    <figure>
      <fieldset className="mb-2 flex gap-2">
        <legend className="sr-only">How far back</legend>
        {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === range}
            className="min-h-9 rounded-full px-3 text-[0.9375rem] aria-pressed:bg-[var(--ink)] aria-pressed:font-semibold aria-pressed:text-[var(--page)] bg-[var(--control)]"
            onClick={() => {
              setRange(r);
              setChosen(undefined);
            }}
          >
            {r}
          </button>
        ))}
      </fieldset>
      {point && (
        <p className="mb-1 min-h-6 tabular-nums" aria-live="polite">
          <b className="font-semibold">{point.kg} kg</b>
          <span className="text-muted">
            {' '}
            on {DAY_MONTH.format(new Date(dateOfDay(point.day)))}, trend {point.trend.toFixed(1)}
          </span>
        </p>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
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
            <line x1={LEFT} x2={width} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={LEFT - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
              {t}
            </text>
          </g>
        ))}
        <text x={LEFT} y={height - 4} fontSize="11" fill="var(--muted)">
          {DAY_MONTH.format(new Date(dateOfDay(first)))}
        </text>
        <text x={width - 6} y={height - 4} textAnchor="end" fontSize="11" fill="var(--muted)">
          {DAY_MONTH.format(new Date(dateOfDay(lastDay)))}
        </text>
        {point && (
          <line
            x1={x(point.day)}
            x2={x(point.day)}
            y1={TOP}
            y2={height - BOTTOM}
            stroke="var(--muted)"
            strokeDasharray="2 3"
          />
        )}
        {points.map((p) => (
          <circle
            key={p.day}
            cx={x(p.day)}
            cy={y(p.kg)}
            r="3.5"
            fill="var(--muted)"
            stroke="var(--raised)"
            strokeWidth="1.5"
          />
        ))}
        <path
          d={points.map((p, i) => `${i ? 'L' : 'M'}${x(p.day)} ${y(p.trend)}`).join('')}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {point && (
          <circle
            cx={x(point.day)}
            cy={y(point.trend)}
            r="5"
            fill="var(--ink)"
            stroke="var(--raised)"
            strokeWidth="2"
          />
        )}
      </svg>
      {points.length > 1 && (
        <input
          type="range"
          className="sr-only"
          aria-label="Day to read"
          min={0}
          max={points.length - 1}
          value={shown}
          onChange={(e) => setChosen(Number(e.target.value))}
        />
      )}
    </figure>
  );
}
