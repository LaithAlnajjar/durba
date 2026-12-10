import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const fewestCoins = defineAlgorithm<{ coins: number[]; amount: number }>({
  title: 'Try every coin as the last one',
  python: `
def fewest_coins(coins: list[int], amount: int) -> int:
    best = [0] + [float("inf")] * amount  # @start
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)  # @fill
    return best[amount] if best[amount] != float("inf") else -1  # @end
`,
  typescript: `
function fewestCoins(coins: number[], amount: number): number {
  const best: number[] = [0, ...new Array(amount).fill(Infinity)]; // @start
  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total) best[total] = Math.min(best[total], best[total - coin] + 1); // @fill
    }
  }
  return best[amount] === Infinity ? -1 : best[amount]; // @end
}
`,
  call: { python: 'fewest_coins(coins, amount)', typescript: 'fewestCoins(coins, amount)' },
  input: { coins: [1, 3, 4], amount: 6 },
  alsoCheck: [
    { coins: [2], amount: 3 },
    { coins: [5, 2], amount: 11 },
    { coins: [7], amount: 0 },
  ],
  refuse: ({ coins, amount }) =>
    coins.length < 1 || coins.length > 4 || coins.some((c) => !Number.isInteger(c) || c < 1)
      ? 'Use 1 to 4 coins, each worth at least 1.'
      : Number.isInteger(amount) && amount >= 0 && amount <= 12
        ? undefined
        : 'Use an amount from 0 to 12.',
  legend: { here: 'Worked out now', waiting: 'Looked up', lit: 'Known', found: 'The answer' },
  *run({ coins, amount }) {
    const best: number[] = [0, ...new Array(amount).fill(Number.POSITIVE_INFINITY)];
    const view = (upTo: number, tones: Record<number, Tone> = {}) => [
      { kind: 'row' as const, label: 'coins', values: coins, noIndex: true },
      {
        kind: 'row' as const,
        label: 'best: fewest coins for each amount',
        values: best.map((b, i) => (i > upTo ? '' : b === Number.POSITIVE_INFINITY ? '∞' : b)),
        tones: {
          ...Object.fromEntries(Array.from({ length: upTo + 1 }, (_, i) => [i, 'lit' as const])),
          ...tones,
        },
      },
    ];
    yield { at: 'start', say: 'An amount of 0 needs no coin.', view: view(0) };
    for (let total = 1; total <= amount; total++) {
      const tones: Record<number, Tone> = { [total]: 'here' };
      const tried: string[] = [];
      for (const coin of coins) {
        if (coin > total) continue;
        const rest = best[total - coin] as number;
        best[total] = Math.min(best[total] as number, rest + 1);
        tones[total - coin] = 'waiting';
        tried.push(
          `last coin ${coin}: ${rest === Number.POSITIVE_INFINITY ? 'impossible' : `${rest} + 1`}`,
        );
      }
      const result = best[total] as number;
      yield {
        at: 'fill',
        say: `Amount ${total}. ${
          tried.length
            ? `${(tried.join(', ') as string).replace(/^l/, 'L')}. ${result === Number.POSITIVE_INFINITY ? "So it can't be paid." : `Best: ${result}.`}`
            : "Every coin is too large, so it can't be paid."
        }`,
        view: view(total, tones),
      };
    }
    const answer = best[amount] as number;
    const possible = answer !== Number.POSITIVE_INFINITY;
    yield {
      at: 'end',
      say: possible
        ? `${amount} needs ${answer} coin${answer === 1 ? '' : 's'}.`
        : `${amount} can't be paid with these coins.`,
      view: view(amount, { [amount]: 'found' }),
    };
    return possible ? answer : -1;
  },
});
