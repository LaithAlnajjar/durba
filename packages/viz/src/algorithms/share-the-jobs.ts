import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

const JOBS = ['A', 'B', 'C'];

export const shareTheJobs = defineAlgorithm<{ cost: number[][] }>({
  title: 'A set of jobs is a number',
  python: `
def cheapest_jobs(cost: list[list[int]]) -> int:
    n = len(cost)
    best = [0] + [float("inf")] * (2**n - 1)  # @start
    for done in range(1, 2**n):
        person = done.bit_count() - 1
        for job in range(n):
            if done & (1 << job):
                before = done ^ (1 << job)
                best[done] = min(best[done], best[before] + cost[person][job])  # @fill
    return best[-1]  # @end
`,
  typescript: `
function cheapestJobs(cost: number[][]): number {
  const n = cost.length;
  const best = [0, ...new Array<number>(2 ** n - 1).fill(Infinity)]; // @start
  for (let done = 1; done < 2 ** n; done++) {
    let person = -1;
    for (let job = 0; job < n; job++) if (done & (1 << job)) person++;
    for (let job = 0; job < n; job++) {
      if (!(done & (1 << job))) continue;
      const before = done ^ (1 << job);
      best[done] = Math.min(best[done], best[before] + cost[person][job]); // @fill
    }
  }
  return best[2 ** n - 1]; // @end
}
`,
  call: { python: 'cheapest_jobs(cost)', typescript: 'cheapestJobs(cost)' },
  input: {
    cost: [
      [3, 4, 8],
      [2, 6, 7],
      [5, 9, 6],
    ],
  },
  alsoCheck: [
    { cost: [[7]] },
    {
      cost: [
        [1, 9],
        [1, 2],
      ],
    },
  ],
  refuse: ({ cost }) =>
    cost.length < 1 || cost.length > 3 || cost.some((row) => row.length !== cost.length)
      ? 'Use as many jobs as people, at most 3.'
      : cost.flat().some((c) => !Number.isInteger(c) || c < 0 || c > 99)
        ? 'Costs are whole numbers from 0 to 99.'
        : undefined,
  legend: { here: 'This set of jobs', waiting: 'One job less', lit: 'Known', found: 'The answer' },
  *run({ cost }) {
    const n = cost.length;
    const all = 2 ** n;
    const best: number[] = [0];
    const names = JOBS.slice(0, n);
    const view = (costTones: Record<string, Tone>, rowTones: Record<number, Tone>) => {
      const rows: Value[][] = [];
      const tones: Record<string, Tone> = {};
      for (let done = 0; done < all; done++) {
        rows.push([...names.map((_, j) => (done & (1 << j) ? '✓' : '')), best[done] ?? '']);
        const tone = rowTones[done] ?? (best[done] === undefined ? undefined : 'lit');
        if (tone) tones[`${done},${n}`] = tone;
      }
      return [
        {
          kind: 'grid' as const,
          label: 'what each job costs, person by person',
          rows: cost,
          tones: costTones,
          rowNames: cost.map((_, p) => p + 1),
          columnNames: names,
        },
        {
          kind: 'grid' as const,
          label: 'every set of jobs, and the cheapest way to get it done',
          rows,
          tones,
          columnNames: [...names, 'best'],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'No jobs, nobody at work: that costs 0.',
      view: view({}, {}),
    };
    for (let done = 1; done < all; done++) {
      const jobs = names.flatMap((_, j) => (done & (1 << j) ? [j] : []));
      const person = jobs.length - 1;
      const options = jobs.map((job) => {
        const before = done ^ (1 << job);
        const price = cost[person]?.[job] as number;
        return { job, before, price, total: (best[before] as number) + price };
      });
      best[done] = Math.min(...options.map((o) => o.total));
      const costTones: Record<string, Tone> = {};
      const rowTones: Record<number, Tone> = { [done]: 'here' };
      for (const o of options) {
        costTones[`${person},${o.job}`] = 'here';
        rowTones[o.before] = 'waiting';
      }
      const set = jobs.map((j) => JOBS[j]).join('');
      yield {
        at: 'fill',
        say: `${set}: person ${person + 1} does the last one. ${options
          .map((o) => `${JOBS[o.job]}: ${best[o.before]} + ${o.price}`)
          .join(', ')}. Cheapest: ${best[done]}.`,
        view: view(costTones, rowTones),
      };
    }
    const answer = best[all - 1] as number;
    yield {
      at: 'end',
      say: `With every job done, the cheapest way costs ${answer}.`,
      view: view({}, { [all - 1]: 'found' }),
    };
    return answer;
  },
});
