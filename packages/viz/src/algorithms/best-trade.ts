import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const bestTrade = defineAlgorithm<{ prices: number[] }>({
  title: 'Remember the cheapest day so far',
  python: `
def best_trade(prices: list[int]) -> int:
    cheapest = prices[0]  # @start
    best = 0  # @start
    for price in prices:
        best = max(best, price - cheapest)  # @sell
        cheapest = min(cheapest, price)  # @buy
    return best  # @end
`,
  typescript: `
function bestTrade(prices: number[]): number {
  let cheapest = prices[0]; // @start
  let best = 0; // @start
  for (const price of prices) {
    best = Math.max(best, price - cheapest); // @sell
    cheapest = Math.min(cheapest, price); // @buy
  }
  return best; // @end
}
`,
  call: { python: 'best_trade(prices)', typescript: 'bestTrade(prices)' },
  input: { prices: [5, 3, 8, 2, 4] },
  alsoCheck: [{ prices: [7] }, { prices: [9, 6, 4, 1] }, { prices: [2, 2, 5, 1, 9] }],
  refuse: ({ prices }) =>
    prices.length < 1 || prices.length > 10 || prices.some((p) => !(p >= 0))
      ? 'Use one to ten prices, none below zero.'
      : undefined,
  legend: { here: 'Today', lit: 'Cheapest day so far' },
  *run({ prices }) {
    let cheapest = prices[0] ?? 0;
    let cheapestDay = 0;
    let best = 0;
    const view = (today?: number) => {
      const tones: Record<number, Tone> = { [cheapestDay]: 'lit' };
      if (today !== undefined) tones[today] = 'here';
      return [
        { kind: 'row' as const, label: 'prices', values: prices, tones, heights: true },
        {
          kind: 'vars' as const,
          items: [
            ['cheapest', cheapest],
            ['best', best],
          ] as [string, number][],
        },
      ];
    };

    yield {
      at: 'start',
      say: `Start with the first price, ${cheapest}, as the cheapest. No trade has been made, so the best profit is 0.`,
      view: view(),
    };
    for (const [day, price] of prices.entries()) {
      const profit = price - cheapest;
      const improved = profit > best;
      const before = cheapest;
      best = Math.max(best, profit);
      yield {
        at: 'sell',
        say:
          profit > 0
            ? `Sell on day ${day} for ${price}. The best day to have bought cost ${cheapest}, so the profit is ${profit}. ${improved ? 'That is the best so far.' : `${best} is still better.`}`
            : `Selling on day ${day} for ${price} makes no money, because the cheapest price so far is ${cheapest}.`,
        view: view(day),
      };
      if (price < cheapest) {
        cheapest = price;
        cheapestDay = day;
      }
      yield {
        at: 'buy',
        say:
          cheapest < before
            ? `${price} is a new cheapest price. Every later sale will compare against it.`
            : `${price} is not cheaper than ${cheapest}, so nothing changes.`,
        view: view(day),
        row: {
          Day: day,
          Price: price,
          'Cheapest before': before,
          'Profit if sold today': profit,
          'Best so far': best,
        },
      };
    }
    yield {
      at: 'end',
      say: `Every selling day has been tried. The best profit is ${best}.`,
      view: view(),
    };
    return best;
  },
});
