import { defineAlgorithm, type Step } from '../define';
import type { Tone, Value } from '../views';

export const digitDp = defineAlgorithm<{ n: number }>({
  title: 'Build valid numbers one digit at a time and memoise',
  python: `
def count_no_adjacent_same(n: int) -> int:
    if n <= 0:
        return 0  # @zero
    digits = [int(ch) for ch in str(n)]
    memo: dict[tuple[int, bool, int], int] = {}

    def ways(pos: int, tight: bool, prev: int) -> int:
        if pos == len(digits):
            return 1 if prev != -1 else 0  # @base
        key = (pos, tight, prev)
        if key in memo:
            return memo[key]  # @memo
        limit = digits[pos] if tight else 9  # @limit
        total = 0
        for d in range(limit + 1):
            next_tight = tight and d == limit
            if prev == -1 and d == 0:
                total += ways(pos + 1, next_tight, -1)
            elif d != prev:
                total += ways(pos + 1, next_tight, d)
        memo[key] = total  # @store
        return total

    return ways(0, True, -1)  # @end
`,
  typescript: `
function countNoAdjacentSame(n: number): number {
  if (n <= 0) return 0; // @zero
  const digits = [...String(n)].map(Number);
  const memo = new Map<string, number>();

  function ways(pos: number, tight: boolean, prev: number): number {
    if (pos === digits.length) return prev !== -1 ? 1 : 0; // @base
    const key = \`\${pos},\${tight ? 1 : 0},\${prev}\`;
    if (memo.has(key)) return memo.get(key)!; // @memo
    const limit = tight ? digits[pos] : 9; // @limit
    let total = 0;
    for (let d = 0; d <= limit; d++) {
      const nextTight = tight && d === limit;
      if (prev === -1 && d === 0) total += ways(pos + 1, nextTight, -1);
      else if (d !== prev) total += ways(pos + 1, nextTight, d);
    }
    memo.set(key, total); // @store
    return total;
  }

  return ways(0, true, -1); // @end
}
`,
  call: { python: 'count_no_adjacent_same(n)', typescript: 'countNoAdjacentSame(n)' },
  input: { n: 212 },
  alsoCheck: [{ n: 0 }, { n: 9 }, { n: 22 }, { n: 100 }],
  refuse: ({ n }) =>
    !Number.isInteger(n) || n < 0 || n > 999 ? 'Use a whole number from 0 to 999.' : undefined,
  legend: {
    here: 'Current digit / state',
    lit: 'Earlier digits placed',
    found: 'Cache hit / final answer',
  },
  *run({ n }) {
    const digits = n > 0 ? [...String(n)].map(Number) : [0];
    const memo = new Map<string, number>();
    const entries = (): [string, Value][] => [...memo.entries()];

    const view = (
      pos: number,
      tight: boolean,
      prev: number,
      limit: Value,
      hereKey?: string,
      foundKey?: string,
    ) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < digits.length; i++) {
        if (i < pos) tones[i] = 'lit';
        else if (i === pos) tones[i] = 'here';
      }
      return [
        { kind: 'row' as const, label: 'digits of n', values: digits, tones },
        {
          kind: 'vars' as const,
          items: [
            ['pos', pos],
            ['tight', tight ? 'yes' : 'no'],
            ['prev', prev === -1 ? 'none (leading 0)' : prev],
            ['limit', limit],
          ] as [string, Value][],
        },
        {
          kind: 'map' as const,
          label: 'memo: (pos, tight, prev) → count',
          entries: entries(),
          ...(hereKey !== undefined ? { here: hereKey } : {}),
          ...(foundKey !== undefined ? { found: foundKey } : {}),
        },
      ];
    };

    if (n <= 0) {
      yield {
        at: 'zero',
        say: 'There are no positive integers up to 0, so the count is 0.',
        view: view(0, true, -1, 0),
      };
      return 0;
    }

    const label = (pos: number, tight: boolean, prev: number) =>
      `(${pos},${tight ? 'T' : 'F'},${prev === -1 ? '−' : prev})`;

    function* ways(pos: number, tight: boolean, prev: number): Generator<Step, number> {
      if (pos === digits.length) return prev !== -1 ? 1 : 0;
      const key = label(pos, tight, prev);
      const cached = memo.get(key);
      if (cached !== undefined) return cached;

      const limit = tight ? (digits[pos] as number) : 9;
      let total = 0;
      let hits = 0;
      let lastHitKey: string | undefined;

      for (let d = 0; d <= limit; d++) {
        const nextTight = tight && d === limit;
        if (prev === -1 && d === 0) {
          const childKey = label(pos + 1, nextTight, -1);
          if (pos + 1 < digits.length && memo.has(childKey)) {
            hits++;
            lastHitKey = childKey;
            total += memo.get(childKey) as number;
          } else {
            total += yield* ways(pos + 1, nextTight, -1);
          }
        } else if (d !== prev) {
          const childKey = label(pos + 1, nextTight, d);
          if (pos + 1 < digits.length && memo.has(childKey)) {
            hits++;
            lastHitKey = childKey;
            total += memo.get(childKey) as number;
          } else {
            total += yield* ways(pos + 1, nextTight, d);
          }
        }
      }

      memo.set(key, total);
      const atLeaf = pos === digits.length - 1;
      const markers = [
        ...(atLeaf ? ['base'] : []),
        ...(hits > 0 ? ['memo'] : []),
        'limit',
        'store',
      ];
      yield {
        at: markers,
        say: atLeaf
          ? `At the last digit (pos ${pos}, ${tight ? 'tight' : 'free'}, prev ${prev === -1 ? 'none' : prev}): digits 0..${limit}${prev === -1 ? ', skipping 0 alone' : `, skipping ${prev}`} give ${total} valid completion${total === 1 ? '' : 's'}.`
          : `State ${key} tries digits 0..${limit}${hits > 0 ? ` (${hits} subproblem${hits === 1 ? '' : 's'} reused straight from memo)` : ''} → ${total} valid number${total === 1 ? '' : 's'}.`,
        view: view(pos, tight, prev, `0..${limit}`, key, lastHitKey),
        row: {
          State: key,
          Limit: `0..${limit}`,
          'Memo hits': hits,
          Count: total,
        },
      };
      return total;
    }

    const answer = yield* ways(0, true, -1);
    const rootKey = label(0, true, -1);
    yield {
      at: 'end',
      say: `In total, ${answer} integer${answer === 1 ? '' : 's'} from 1 to ${n} have no two adjacent equal digits.`,
      view: view(digits.length, false, -1, '-', undefined, rootKey),
    };
    return answer;
  },
});
