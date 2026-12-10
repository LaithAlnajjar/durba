import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const slowestSpeed = defineAlgorithm<{ piles: number[]; hours: number }>({
  title: 'Search among the possible answers',
  python: `
def slowest_speed(piles: list[int], hours: int) -> int:
    def hours_at(speed: int) -> int:
        return sum((pile + speed - 1) // speed for pile in piles)

    low, high = 1, max(piles)  # @start
    while low < high:
        speed = (low + high) // 2  # @yes, no
        if hours_at(speed) <= hours:  # @yes, no
            high = speed  # @yes
        else:
            low = speed + 1  # @no
    return low  # @end
`,
  typescript: `
function slowestSpeed(piles: number[], hours: number): number {
  const hoursAt = (speed: number) =>
    piles.reduce((sum, pile) => sum + Math.ceil(pile / speed), 0);

  let [low, high] = [1, Math.max(...piles)]; // @start
  while (low < high) {
    const speed = Math.floor((low + high) / 2); // @yes, no
    if (hoursAt(speed) <= hours) high = speed; // @yes
    else low = speed + 1; // @no
  }
  return low; // @end
}
`,
  call: { python: 'slowest_speed(piles, hours)', typescript: 'slowestSpeed(piles, hours)' },
  input: { piles: [3, 6, 7, 11], hours: 8 },
  alsoCheck: [
    { piles: [5], hours: 5 },
    { piles: [8, 2], hours: 2 },
    { piles: [4, 4, 4], hours: 7 },
  ],
  refuse: ({ piles, hours }) =>
    piles.length === 0 || piles.length > 6 || piles.some((p) => !(p >= 1 && p <= 14))
      ? 'Use one to six piles, each from 1 to 14.'
      : hours < piles.length
        ? 'There must be at least one hour per pile.'
        : undefined,
  legend: {
    here: 'The speed being tested',
    out: 'Too slow',
    lit: 'Fast enough',
    found: 'The slowest that works',
  },
  *run({ piles, hours }) {
    const hoursAt = (speed: number) => piles.reduce((sum, p) => sum + Math.ceil(p / speed), 0);
    let [low, high] = [1, Math.max(...piles)];
    const speeds = Array.from({ length: high }, (_, i) => i + 1);
    const view = (speed?: number, done = false) => {
      const tones: Record<number, Tone> = {};
      speeds.forEach((s, i) => {
        if (s < low) tones[i] = 'out';
        if (s > high) tones[i] = 'lit';
        if (s === speed) tones[i] = 'here';
        if (done && s === low) tones[i] = 'found';
      });
      return [
        { kind: 'row' as const, label: 'possible speeds', values: speeds, tones, noIndex: true },
        {
          kind: 'vars' as const,
          items: [
            ['piles', piles.join(', ')],
            ['hours allowed', hours],
            ['hours needed', speed === undefined ? null : hoursAt(speed)],
          ] as [string, string | number | null][],
        },
      ];
    };
    yield {
      at: 'start',
      say: `The answer is a speed from 1 to ${high}. Search among those.`,
      view: view(),
    };
    while (low < high) {
      const speed = Math.floor((low + high) / 2);
      const needed = hoursAt(speed);
      const yes = needed <= hours;
      yield {
        at: yes ? 'yes' : 'no',
        say: yes
          ? `At speed ${speed} it takes ${needed} hours. That works, so every faster speed works too. Try slower.`
          : `At speed ${speed} it takes ${needed} hours. Too long, and slower is even worse. Go faster.`,
        view: view(speed),
        row: {
          low,
          high,
          Speed: speed,
          Hours: piles.map((p) => Math.ceil(p / speed)).join(' + '),
          Total: needed,
          'Works?': yes ? 'yes' : 'no',
        },
      };
      if (yes) high = speed;
      else low = speed + 1;
    }
    yield {
      at: 'end',
      say: `Only ${low} is left. It is the slowest speed that works.`,
      view: view(undefined, true),
    };
    return low;
  },
});
