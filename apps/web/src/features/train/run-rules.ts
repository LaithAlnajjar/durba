import type { HealthRun, Workout } from '@lt/shared';

/**
 * A time typed as `28:40` (minutes and seconds), `1:02:03` (hours too) or `28` (minutes), in seconds.
 * Null when it can't be read.
 */
export function readTime(text: string): number | null {
  const parts = text.trim().split(':');
  if (parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return null;
  const numbers = parts.map(Number);
  if (numbers.length === 1) numbers.push(0);
  if (numbers.slice(1).some((n) => n >= 60)) return null;
  const seconds = numbers.reduce((total, n) => total * 60 + n, 0);
  return seconds > 0 ? seconds : null;
}

const two = (n: number) => String(n).padStart(2, '0');

/** Seconds as `28:40`, or `1:02:03` past an hour. */
export function timeText(seconds: number): string {
  const s = Math.round(seconds);
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  return hours > 0 ? `${hours}:${two(minutes)}:${two(s % 60)}` : `${minutes}:${two(s % 60)}`;
}

/** Minutes and seconds per kilometre, like `5:30 /km`. */
export const paceText = (km: number, seconds: number): string => `${timeText(seconds / km)} /km`;

export type Done =
  | { kind: 'workout'; at: string; workout: Workout }
  | { kind: 'run'; at: string; run: HealthRun };

/** Workouts and runs in one history, newest first. */
export const history = (workouts: Workout[], runs: HealthRun[]): Done[] =>
  [
    ...workouts.map((workout) => ({ kind: 'workout' as const, at: workout.startedAt, workout })),
    ...runs.map((run) => ({ kind: 'run' as const, at: run.startedAt, run })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
