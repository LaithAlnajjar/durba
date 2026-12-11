import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const packTheBag = defineAlgorithm<{ weight: number[]; value: number[]; room: number }>({
  title: 'Each thing goes in or stays out',
  python: `
def best_bag(weight: list[int], value: list[int], room: int) -> int:
    n = len(weight)
    best = [[0] * (room + 1) for _ in range(n + 1)]  # @start
    for i in range(1, n + 1):
        w, v = weight[i - 1], value[i - 1]
        for r in range(room + 1):
            best[i][r] = best[i - 1][r]  # @row
            if w <= r:
                best[i][r] = max(best[i][r], best[i - 1][r - w] + v)  # @row
    return best[n][room]  # @end
`,
  typescript: `
function bestBag(weight: number[], value: number[], room: number): number {
  const n = weight.length;
  const best = Array.from({ length: n + 1 }, () => new Array<number>(room + 1).fill(0)); // @start
  for (let i = 1; i <= n; i++) {
    const w = weight[i - 1], v = value[i - 1];
    for (let r = 0; r <= room; r++) {
      best[i][r] = best[i - 1][r]; // @row
      if (w <= r) best[i][r] = Math.max(best[i][r], best[i - 1][r - w] + v); // @row
    }
  }
  return best[n][room]; // @end
}
`,
  call: { python: 'best_bag(weight, value, room)', typescript: 'bestBag(weight, value, room)' },
  input: { weight: [3, 2, 4], value: [5, 3, 7], room: 6 },
  alsoCheck: [
    { weight: [5], value: [9], room: 3 },
    { weight: [1, 1, 2], value: [1, 4, 4], room: 3 },
  ],
  refuse: ({ weight, value, room }) =>
    weight.length < 1 || weight.length > 4 || weight.length !== value.length
      ? 'Use 1 to 4 things, each with a weight and a value.'
      : [...weight, ...value].some((v) => !Number.isInteger(v) || v < 1 || v > 99)
        ? 'Weights and values are whole numbers from 1 to 99.'
        : Number.isInteger(room) && room >= 1 && room <= 8
          ? undefined
          : 'Use room for 1 to 8.',
  legend: { here: 'Worked out now', waiting: 'Looked up', lit: 'Known', found: 'What goes in' },
  *run({ weight, value, room }) {
    const n = weight.length;
    const best: Value[][] = Array.from({ length: n + 1 }, (_, i) =>
      new Array(room + 1).fill(i === 0 ? 0 : ''),
    );
    const get = (i: number, r: number) => best[i]?.[r] as number;
    const names = ['–', ...weight.map(String)];
    const things = weight.map((w, i): [string, string] => [`${w} kg`, `worth ${value[i]}`]);
    const view = (tones: Record<string, Tone> = {}) => {
      const known: Record<string, Tone> = {};
      for (const [i, row] of best.entries())
        for (const [r, v] of row.entries()) if (v !== '') known[`${i},${r}`] = 'lit';
      return [
        { kind: 'vars' as const, items: things },
        {
          kind: 'grid' as const,
          label: 'best value: a row per thing, a column per kg of room',
          rows: best,
          tones: { ...known, ...tones },
          rowNames: names,
        },
      ];
    };
    yield {
      at: 'start',
      say: 'Without anything to pack, every bag is worth 0.',
      view: view(),
    };
    for (let i = 1; i <= n; i++) {
      const w = weight[i - 1] as number;
      const v = value[i - 1] as number;
      for (let r = 0; r <= room; r++) {
        const out = get(i - 1, r);
        const fits = w <= r;
        const inside = fits ? get(i - 1, r - w) + v : 0;
        (best[i] as Value[])[r] = Math.max(out, inside);
        if (!fits && r < w - 1) continue;
        const tones: Record<string, Tone> = { [`${i - 1},${r}`]: 'waiting', [`${i},${r}`]: 'here' };
        if (fits) tones[`${i - 1},${r - w}`] = 'waiting';
        yield {
          at: 'row',
          say: fits
            ? `Room for ${r}. Without it: ${out}. With it: ${inside - v} for the other ${r - w} kg, plus ${v}, is ${inside}.`
            : `${w} kg doesn't fit into room for ${r} or less. Copy the row above.`,
          view: view(tones),
        };
      }
    }
    const tones: Record<string, Tone> = { [`${n},${room}`]: 'found' };
    const packed: string[] = [];
    let r = room;
    for (let i = n; i > 0; i--) {
      if (get(i, r) === get(i - 1, r)) continue;
      tones[`${i},${r}`] = 'found';
      packed.unshift(`${weight[i - 1]} kg`);
      r -= weight[i - 1] as number;
    }
    const answer = get(n, room);
    yield {
      at: 'end',
      say: packed.length
        ? `The best bag is worth ${answer}, with ${packed.join(' and ')}.`
        : 'Nothing fits, so the bag stays empty.',
      view: view(tones),
    };
    return answer;
  },
});
