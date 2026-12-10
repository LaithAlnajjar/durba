import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const robHouses = defineAlgorithm<{ money: number[] }>({
  title: 'Take it and skip one, or leave it',
  python: `
def most_money(money: list[int]) -> int:
    best = [0] * (len(money) + 1)
    best[1] = money[0]  # @start
    for i in range(2, len(money) + 1):
        leave = best[i - 1]  # @choose
        take = best[i - 2] + money[i - 1]  # @choose
        best[i] = max(leave, take)  # @choose
    return best[-1]  # @end
`,
  typescript: `
function mostMoney(money: number[]): number {
  const best: number[] = new Array(money.length + 1).fill(0);
  best[1] = money[0]; // @start
  for (let i = 2; i <= money.length; i++) {
    const leave = best[i - 1]; // @choose
    const take = best[i - 2] + money[i - 1]; // @choose
    best[i] = Math.max(leave, take); // @choose
  }
  return best.at(-1)!; // @end
}
`,
  call: { python: 'most_money(money)', typescript: 'mostMoney(money)' },
  input: { money: [3, 8, 4, 2, 9, 5] },
  alsoCheck: [{ money: [5] }, { money: [2, 1] }, { money: [2, 1, 1, 2] }],
  refuse: ({ money }) =>
    money.length < 1 || money.length > 9 || money.some((m) => m < 0)
      ? 'Use 1 to 9 houses, with amounts from 0 up.'
      : undefined,
  legend: { here: 'Decided now', waiting: 'Looked up', lit: 'Known', found: 'The answer' },
  *run({ money }) {
    const best: (number | string)[] = new Array(money.length + 1).fill('');
    best[0] = 0;
    best[1] = money[0] as number;
    const view = (tones: Record<number, Tone> = {}, house?: number) => [
      {
        kind: 'row' as const,
        label: 'money in each house',
        values: money,
        ...(house !== undefined && { tones: { [house]: 'here' as const } }),
      },
      {
        kind: 'row' as const,
        label: 'best: most from the first i houses',
        values: [...best],
        tones: {
          ...Object.fromEntries(best.flatMap((b, i) => (b === '' ? [] : [[i, 'lit' as const]]))),
          ...tones,
        },
      },
    ];
    yield {
      at: 'start',
      say: `With no house there is nothing. With one house, take it: ${money[0]}.`,
      view: view(),
    };
    for (let i = 2; i <= money.length; i++) {
      const leave = best[i - 1] as number;
      const here = money[i - 1] as number;
      const take = (best[i - 2] as number) + here;
      best[i] = Math.max(leave, take);
      yield {
        at: 'choose',
        say: `House ${i - 1} holds ${here}. Leave it: ${leave}. Take it: ${take - here} + ${here} = ${take}. ${
          take > leave ? 'Take it.' : take === leave ? "It's the same." : 'Leave it.'
        }`,
        view: view({ [i]: 'here', [i - 1]: 'waiting', [i - 2]: 'waiting' }, i - 1),
      };
    }
    yield {
      at: 'end',
      say: `The most you can take is ${best.at(-1)}.`,
      view: view({ [money.length]: 'found' }),
    };
    return best.at(-1);
  },
});
