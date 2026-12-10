import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const shareOut = defineAlgorithm<{ hunger: number[]; portions: number[] }>({
  title: 'The smallest portion that is enough',
  python: `
def most_fed(hunger: list[int], portions: list[int]) -> int:
    hunger.sort()  # @sort
    portions.sort()  # @sort
    fed = 0
    for portion in portions:
        if fed < len(hunger) and portion >= hunger[fed]:  # @look
            fed += 1  # @give
    return fed  # @end
`,
  typescript: `
function mostFed(hunger: number[], portions: number[]): number {
  hunger.sort((a, b) => a - b); // @sort
  portions.sort((a, b) => a - b); // @sort
  let fed = 0;
  for (const portion of portions) {
    if (fed < hunger.length && portion >= hunger[fed]) { // @look
      fed++; // @give
    }
  }
  return fed; // @end
}
`,
  call: { python: 'most_fed(hunger, portions)', typescript: 'mostFed(hunger, portions)' },
  input: { hunger: [5, 2, 9, 4], portions: [3, 1, 6, 4, 5] },
  alsoCheck: [
    { hunger: [1], portions: [] },
    { hunger: [2, 2], portions: [1, 2, 2, 2] },
  ],
  refuse: ({ hunger, portions }) =>
    hunger.length > 8 || portions.length > 8 || hunger.length < 1
      ? 'Use 1 to 8 people and up to 8 portions.'
      : undefined,
  legend: { here: 'Looking at these', lit: 'Fed', out: 'Too small for anyone left' },
  *run({ hunger: people, portions: plates }) {
    const hunger = people.toSorted((a, b) => a - b);
    const portions = plates.toSorted((a, b) => a - b);
    const used: Record<number, Tone> = {};
    let fed = 0;
    const view = (at = -1) => {
      const first: Record<number, Tone> = {};
      for (let i = 0; i < fed; i++) first[i] = 'lit';
      const second: Record<number, Tone> = { ...used };
      if (at >= 0) {
        if (fed < hunger.length) first[fed] = 'here';
        second[at] = 'here';
      }
      return [
        { kind: 'row' as const, label: 'hunger', values: hunger, tones: first },
        { kind: 'row' as const, label: 'portions', values: portions, tones: second },
        { kind: 'vars' as const, items: [['fed', fed]] as [string, number][] },
      ];
    };
    yield { at: 'sort', say: 'Sort both, the smallest first.', view: view() };
    for (const [i, portion] of portions.entries()) {
      const next = hunger[fed];
      const enough = next !== undefined && portion >= next;
      yield {
        at: enough ? ['look', 'give'] : 'look',
        say:
          next === undefined
            ? `Everyone is fed. The portion of ${portion} is left over.`
            : enough
              ? `A portion of ${portion} is enough for a hunger of ${next}. Give it away.`
              : `A portion of ${portion} isn't enough for ${next}, and everyone else is hungrier. Nobody can use it.`,
        view: view(i),
      };
      if (enough) {
        used[i] = 'lit';
        fed++;
      } else used[i] = 'out';
    }
    yield { at: 'end', say: `${fed} of ${hunger.length} people are fed.`, view: view() };
    return fed;
  },
});
