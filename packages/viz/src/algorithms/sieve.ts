import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

const COLUMNS = 7;

export const sieve = defineAlgorithm<{ n: number }>({
  title: 'Cross out the multiples',
  python: `
def count_primes(n: int) -> int:
    """How many primes are below n."""
    prime = [False, False] + [True] * (n - 2)  # @start
    p = 2
    while p * p < n:
        if prime[p]:
            for multiple in range(p * p, n, p):  # @cross
                prime[multiple] = False  # @cross
        p += 1
    return sum(prime[:n])  # @end
`,
  typescript: `
// how many primes are below n
function countPrimes(n: number): number {
  const prime = new Array<boolean>(n).fill(true).fill(false, 0, 2); // @start
  for (let p = 2; p * p < n; p++) {
    if (!prime[p]) continue;
    for (let multiple = p * p; multiple < n; multiple += p) { // @cross
      prime[multiple] = false; // @cross
    }
  }
  return prime.filter(Boolean).length; // @end
}
`,
  call: { python: 'count_primes(n)', typescript: 'countPrimes(n)' },
  input: { n: 35 },
  alsoCheck: [{ n: 0 }, { n: 2 }, { n: 3 }, { n: 10 }, { n: 49 }],
  refuse: ({ n }) =>
    Number.isInteger(n) && n >= 0 && n <= 70 ? undefined : 'Use a whole number from 0 to 70.',
  legend: {
    here: 'This prime',
    waiting: 'Crossed out now',
    out: 'Not prime',
    found: 'Prime',
  },
  *run({ n }) {
    const out = new Set([0, 1]);
    const rows = Array.from({ length: Math.ceil(n / COLUMNS) }, (_, r) =>
      Array.from({ length: COLUMNS }, (_, c) => (r * COLUMNS + c < n ? r * COLUMNS + c : '')),
    );
    const key = (m: number) => `${Math.floor(m / COLUMNS)},${m % COLUMNS}`;
    const view = (extra: [number, Tone][] = []) => {
      const tones: Record<string, Tone> = {};
      for (const m of out) if (m < n) tones[key(m)] = 'out';
      for (const [m, tone] of extra) tones[key(m)] = tone;
      return [
        {
          kind: 'grid' as const,
          label: `the numbers below ${n}`,
          rows,
          tones,
          rowNames: rows.map(() => ''),
          columnNames: new Array(COLUMNS).fill(''),
        },
      ];
    };
    yield {
      at: 'start',
      say: '0 and 1 are not prime. All the others may be.',
      view: view(),
    };
    for (let p = 2; p * p < n; p++) {
      if (out.has(p)) continue;
      const crossed: number[] = [];
      for (let m = p * p; m < n; m += p) {
        if (!out.has(m)) crossed.push(m);
        out.add(m);
      }
      yield {
        at: 'cross',
        say: `${p} is prime. Cross out its multiples, from ${p} · ${p} = ${p * p} on.`,
        view: view([...crossed.map((m): [number, Tone] => [m, 'waiting']), [p, 'here']]),
      };
    }
    const primes = Array.from({ length: n }, (_, m) => m).filter((m) => !out.has(m));
    yield {
      at: 'end',
      say: `What's left is prime. There are ${primes.length} primes below ${n}.`,
      view: view(primes.map((m) => [m, 'found'])),
    };
    return primes.length;
  },
});
