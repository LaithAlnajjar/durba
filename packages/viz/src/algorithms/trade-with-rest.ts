import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const tradeWithRest = defineAlgorithm<{ prices: number[] }>({
  title: 'Three states, day by day',
  python: `
def most_profit(prices: list[int]) -> int:
    holding, sold, free = float("-inf"), float("-inf"), 0  # @start
    for price in prices:
        holding, sold, free = (
            max(holding, free - price),  # @day
            holding + price,  # @day
            max(free, sold),  # @day
        )
    return max(sold, free)  # @end
`,
  typescript: `
function mostProfit(prices: number[]): number {
  let holding = -Infinity, sold = -Infinity, free = 0; // @start
  for (const price of prices) {
    [holding, sold, free] = [
      Math.max(holding, free - price), // @day
      holding + price, // @day
      Math.max(free, sold), // @day
    ];
  }
  return Math.max(sold, free); // @end
}
`,
  call: { python: 'most_profit(prices)', typescript: 'mostProfit(prices)' },
  input: { prices: [2, 5, 1, 3, 6] },
  alsoCheck: [{ prices: [4] }, { prices: [5, 3, 1] }, { prices: [1, 2, 3, 0, 2] }],
  refuse: ({ prices }) =>
    prices.length < 1 || prices.length > 7
      ? 'Use 1 to 7 prices.'
      : prices.some((p) => !Number.isInteger(p) || p < 0 || p > 99)
        ? 'Prices are whole numbers from 0 to 99.'
        : undefined,
  legend: { here: 'Worked out today', waiting: 'Looked up', lit: 'Known', found: 'The answer' },
  *run({ prices }) {
    const names = ['holding', 'sold', 'free'];
    const table: Value[][] = names.map(() => ['', ...prices.map(() => '')]);
    const put = (day: number, values: number[]) => {
      for (const [row, v] of values.entries())
        (table[row] as Value[])[day] = v === Number.NEGATIVE_INFINITY ? '–' : v;
    };
    const view = (day: number, extra: Record<string, Tone>) => {
      const tones: Record<string, Tone> = {};
      for (const row of names.keys()) for (let d = 0; d <= day; d++) tones[`${row},${d}`] = 'lit';
      return [
        {
          kind: 'grid' as const,
          label: 'most money in each state, after each price',
          rows: table,
          tones: { ...tones, ...extra },
          rowNames: names,
          columnNames: ['start', ...prices],
        },
      ];
    };
    let [holding, sold, free] = [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, 0];
    put(0, [holding, sold, free]);
    yield {
      at: 'start',
      say: 'At the start, only “free” is possible, with 0. A dash means it can’t happen.',
      view: view(0, {}),
    };
    for (const [i, price] of prices.entries()) {
      const before = { holding, sold, free };
      const buy = free - price;
      holding = Math.max(before.holding, buy);
      sold = before.holding + price;
      free = Math.max(before.free, before.sold);
      put(i + 1, [holding, sold, free]);
      const bought =
        buy > before.holding
          ? `Buy: ${before.free} − ${price} = ${buy}.`
          : `Keep holding: ${holding}.`;
      const sale =
        sold === Number.NEGATIVE_INFINITY
          ? 'Nothing to sell yet.'
          : `Sell: ${before.holding} + ${price} = ${sold}.`;
      const rest =
        before.sold > before.free ? `Rest after the sale: ${free}.` : `Stay free: ${free}.`;
      yield {
        at: 'day',
        say: `Price ${price}. ${bought} ${sale} ${rest}`,
        view: view(i + 1, {
          [`0,${i}`]: 'waiting',
          [`1,${i}`]: 'waiting',
          [`2,${i}`]: 'waiting',
          [`0,${i + 1}`]: 'here',
          [`1,${i + 1}`]: 'here',
          [`2,${i + 1}`]: 'here',
        }),
      };
    }
    const answer = Math.max(sold, free);
    yield {
      at: 'end',
      say: `In the end you want to hold nothing. The better of “sold” and “free” is ${answer}.`,
      view: view(prices.length, { [`${sold >= free ? 1 : 2},${prices.length}`]: 'found' }),
    };
    return answer;
  },
});
