import { defineAlgorithm } from '../define';
import type { Pointer, Span, Tone, Value } from '../views';

export const weightedPick = defineAlgorithm<{ weights: number[]; target: number }>({
  title: 'Prefix sums map weights to intervals; binary search finds the hit',
  python: `
def pick_weighted(weights: list[int], target: int) -> int:
    prefix: list[int] = []
    running = 0
    for w in weights:
        running += w  # @build
        prefix.append(running)  # @build

    low, high = 0, len(prefix) - 1  # @search
    while low < high:
        mid = (low + high) // 2  # @mid
        if prefix[mid] >= target:
            high = mid  # @left
        else:
            low = mid + 1  # @right
    return low  # @end
`,
  typescript: `
function pickWeighted(weights: number[], target: number): number {
  const prefix: number[] = [];
  let running = 0;
  for (const w of weights) {
    running += w; // @build
    prefix.push(running); // @build
  }

  let low = 0; // @search
  let high = prefix.length - 1; // @search
  while (low < high) {
    const mid = Math.floor((low + high) / 2); // @mid
    if (prefix[mid] >= target) high = mid; // @left
    else low = mid + 1; // @right
  }
  return low; // @end
}
`,
  call: { python: 'pick_weighted(weights, target)', typescript: 'pickWeighted(weights, target)' },
  input: { weights: [1, 3, 2, 4, 2], target: 7 },
  alsoCheck: [
    { weights: [5], target: 1 },
    { weights: [1, 3, 6], target: 1 },
    { weights: [1, 3, 6], target: 4 },
    { weights: [1, 3, 6], target: 5 },
  ],
  refuse: ({ weights, target }) => {
    if (
      weights.length < 1 ||
      weights.length > 8 ||
      weights.some((w) => !Number.isInteger(w) || w < 1 || w > 20)
    ) {
      return 'Use 1 to 8 positive whole weights from 1 to 20.';
    }
    const total = weights.reduce((a, b) => a + b, 0);
    if (!Number.isInteger(target) || target < 1 || target > total) {
      return `Choose a target from 1 to ${total}.`;
    }
    return undefined;
  },
  legend: {
    here: 'Just built / checking mid',
    lit: 'Prefix built',
    out: 'Ruled out',
    found: 'Chosen bucket',
  },
  *run({ weights, target }) {
    const total = weights.reduce((a, b) => a + b, 0);
    const prefix: Value[] = new Array<Value>(weights.length).fill('');
    const ends: number[] = [];

    const makeView = (
      builtCount: number,
      tones: Record<number, Tone>,
      pointers: Pointer[],
      low: Value,
      high: Value,
      showTarget: boolean,
    ) => {
      const spans: Span[] = [];
      for (let i = 0; i < builtCount; i++) {
        const from = i === 0 ? 0 : (ends[i - 1] as number);
        const to = ends[i] as number;
        spans.push({
          from,
          to,
          line: 0,
          label: `#${i} (${weights[i]})`,
          tone: tones[i] ?? 'lit',
        });
      }
      return [
        {
          kind: 'timeline' as const,
          label: `number line 0..${total} (bucket i covers (prefix[i−1], prefix[i]])`,
          scale: { from: 0, to: total },
          spans,
          ...(showTarget ? { moment: { at: target, name: `target = ${target}` } } : {}),
        },
        {
          kind: 'row' as const,
          label: 'prefix sums',
          values: [...prefix],
          tones,
          pointers,
        },
        {
          kind: 'vars' as const,
          items: [
            ['target', target],
            ['low', low],
            ['high', high],
          ] as [string, Value][],
        },
      ];
    };

    let running = 0;
    for (let i = 0; i < weights.length; i++) {
      const start = running;
      running += weights[i] as number;
      prefix[i] = running;
      ends.push(running);
      const tones: Record<number, Tone> = {};
      for (let k = 0; k < i; k++) tones[k] = 'lit';
      tones[i] = 'here';
      yield {
        at: 'build',
        say: `Bucket ${i} has weight ${weights[i]}, so it covers (${start}, ${running}] — prefix[${i}] = ${running}.`,
        view: makeView(i + 1, tones, [{ name: 'i', at: i }], '-', '-', false),
      };
    }

    let low = 0;
    let high = weights.length - 1;
    yield {
      at: 'search',
      say: `Drop target = ${target} onto the number line. Binary search for the first prefix ≥ ${target}.`,
      view: makeView(
        weights.length,
        {},
        [
          { name: 'low', at: low },
          { name: 'high', at: high },
        ],
        low,
        high,
        true,
      ),
    };

    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const val = ends[mid] as number;
      const enough = val >= target;
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < weights.length; i++) {
        if (i < low || i > high) tones[i] = 'out';
        else tones[i] = 'lit';
      }
      tones[mid] = 'here';

      yield {
        at: ['mid', enough ? 'left' : 'right'],
        say: enough
          ? `mid = ${mid}: prefix[${mid}] = ${val} ≥ ${target}. Bucket ${mid} might be the first hit, so pull high = ${mid}.`
          : `mid = ${mid}: prefix[${mid}] = ${val} < ${target}. Buckets up to ${mid} are too small, so move low = ${mid + 1}.`,
        view: makeView(
          weights.length,
          tones,
          [
            { name: 'low', at: low },
            { name: 'mid', at: mid },
            { name: 'high', at: high },
          ],
          low,
          high,
          true,
        ),
        row: {
          low,
          mid,
          high,
          'prefix[mid]': val,
          Decision: enough ? `high = ${mid}` : `low = ${mid + 1}`,
        },
      };

      if (enough) high = mid;
      else low = mid + 1;
    }

    const finalTones: Record<number, Tone> = {};
    for (let i = 0; i < weights.length; i++) finalTones[i] = i === low ? 'found' : 'out';
    const loBound = low === 0 ? 0 : (ends[low - 1] as number);
    yield {
      at: 'end',
      say: `low and high meet at index ${low}, whose interval (${loBound}, ${ends[low]}] contains ${target}. Return ${low}.`,
      view: makeView(weights.length, finalTones, [{ name: 'pick', at: low }], low, high, true),
    };
    return low;
  },
});
