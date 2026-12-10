import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const mostWater = defineAlgorithm<{ heights: number[] }>({
  title: 'Always move the lower wall',
  python: `
def most_water(heights: list[int]) -> int:
    left, right = 0, len(heights) - 1  # @start
    best = 0  # @start
    while left < right:
        area = min(heights[left], heights[right]) * (right - left)  # @measure
        best = max(best, area)  # @measure
        if heights[left] < heights[right]:
            left += 1  # @left
        else:
            right -= 1  # @right
    return best  # @end
`,
  typescript: `
function mostWater(heights: number[]): number {
  let left = 0; // @start
  let right = heights.length - 1; // @start
  let best = 0; // @start
  while (left < right) {
    const area = Math.min(heights[left], heights[right]) * (right - left); // @measure
    best = Math.max(best, area); // @measure
    if (heights[left] < heights[right]) left++; // @left
    else right--; // @right
  }
  return best; // @end
}
`,
  call: { python: 'most_water(heights)', typescript: 'mostWater(heights)' },
  input: { heights: [2, 7, 4, 8, 3, 6, 1] },
  alsoCheck: [
    { heights: [1, 1] },
    { heights: [5] },
    { heights: [4, 4, 4, 4] },
    { heights: [1, 9, 9, 1] },
  ],
  refuse: ({ heights }) =>
    heights.length > 10 || heights.some((h) => !(h >= 0))
      ? 'Use up to ten heights, none below zero.'
      : undefined,
  legend: { here: 'The two walls', out: 'Ruled out', found: 'The best pair' },
  *run({ heights }) {
    let left = 0;
    let right = heights.length - 1;
    let best = 0;
    let bestPair: [number, number] | undefined;
    const view = (area: number | null, done = false) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < heights.length; i++) if (i < left || i > right) tones[i] = 'out';
      if (left < right) {
        tones[left] = 'here';
        tones[right] = 'here';
      }
      if (done && bestPair) for (const i of bestPair) tones[i] = 'found';
      return [
        {
          kind: 'row' as const,
          label: 'heights',
          values: heights,
          tones,
          heights: true,
          ...(left < right && { range: { from: left, to: right } }),
        },
        {
          kind: 'vars' as const,
          items: [
            ['area', area],
            ['best', best],
          ] as [string, number | null][],
        },
      ];
    };
    yield { at: 'start', say: 'Start with the widest container.', view: view(null) };
    while (left < right) {
      const a = heights[left] as number;
      const b = heights[right] as number;
      const width = right - left;
      const area = Math.min(a, b) * width;
      if (area > best) bestPair = [left, right];
      best = Math.max(best, area);
      const moveLeft = a < b;
      yield {
        at: 'measure',
        say: `The lower wall is ${Math.min(a, b)} and the width is ${width}, so this holds ${area}. The best is ${best}.`,
        view: view(area),
        row: {
          'Left wall': a,
          'Right wall': b,
          Width: width,
          Area: area,
          Best: best,
          Move: moveLeft ? 'left' : 'right',
        },
      };
      if (moveLeft) left++;
      else right--;
      yield {
        at: moveLeft ? 'left' : 'right',
        say: `Every narrower container with the wall of ${moveLeft ? a : b} would hold less. Drop that wall.`,
        view: view(null),
      };
    }
    yield {
      at: 'end',
      say: `The walls have met. The most any pair can hold is ${best}.`,
      view: view(null, true),
    };
    return best;
  },
});
