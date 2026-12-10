import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const trapRain = defineAlgorithm<{ heights: number[] }>({
  title: 'Water above each roof',
  python: `
def trap(heights: list[int]) -> int:
    left, right = 0, len(heights) - 1  # @start
    left_max = right_max = 0  # @start
    water = 0  # @start
    while left <= right:
        if left_max <= right_max:
            left_max = max(left_max, heights[left])  # @left
            water += left_max - heights[left]  # @left
            left += 1  # @left
        else:
            right_max = max(right_max, heights[right])  # @right
            water += right_max - heights[right]  # @right
            right -= 1  # @right
    return water  # @end
`,
  typescript: `
function trap(heights: number[]): number {
  let [left, right] = [0, heights.length - 1]; // @start
  let [leftMax, rightMax] = [0, 0]; // @start
  let water = 0; // @start
  while (left <= right) {
    if (leftMax <= rightMax) {
      leftMax = Math.max(leftMax, heights[left]); // @left
      water += leftMax - heights[left]; // @left
      left++; // @left
    } else {
      rightMax = Math.max(rightMax, heights[right]); // @right
      water += rightMax - heights[right]; // @right
      right--; // @right
    }
  }
  return water; // @end
}
`,
  call: { python: 'trap(heights)', typescript: 'trap(heights)' },
  input: { heights: [3, 0, 2, 1, 4, 1, 2] },
  alsoCheck: [
    { heights: [] },
    { heights: [1, 2, 3] },
    { heights: [5, 0, 5] },
    { heights: [4, 2, 0, 3, 2, 5] },
  ],
  refuse: ({ heights }) =>
    heights.length > 12 || heights.some((h) => !(h >= 0))
      ? 'Use up to twelve heights, none below zero.'
      : undefined,
  legend: { here: 'Being settled', lit: 'Settled' },
  *run({ heights }) {
    let [left, right] = [0, heights.length - 1];
    let [leftMax, rightMax] = [0, 0];
    let water = 0;
    const settled = new Set<number>();
    const view = (here?: number) => {
      const tones: Record<number, Tone> = {};
      for (const i of settled) tones[i] = 'lit';
      if (here !== undefined) tones[here] = 'here';
      return [
        { kind: 'row' as const, label: 'heights', values: heights, tones, heights: true },
        {
          kind: 'vars' as const,
          items: [
            ['left max', leftMax],
            ['right max', rightMax],
            ['water', water],
          ] as [string, number][],
        },
      ];
    };
    yield { at: 'start', say: 'No wall has been seen from either side yet.', view: view() };
    while (left <= right) {
      const fromLeft = leftMax <= rightMax;
      const at = fromLeft ? left : right;
      const height = heights[at] as number;
      if (fromLeft) leftMax = Math.max(leftMax, height);
      else rightMax = Math.max(rightMax, height);
      const level = fromLeft ? leftMax : rightMax;
      water += level - height;
      const side = fromLeft ? 'left' : 'right';
      yield {
        at: side,
        say:
          level === height
            ? `Roof ${at} is as high as the tallest wall on its ${side}, so no water stays on it.`
            : `The ${side} side is the lower one, and its tallest wall is ${level}. Roof ${at} is ${height} high, so it holds ${level - height}.`,
        view: view(at),
        row: {
          Roof: at,
          Height: height,
          Side: side,
          'Water level': level,
          Added: level - height,
          Total: water,
        },
      };
      settled.add(at);
      if (fromLeft) left++;
      else right--;
    }
    yield { at: 'end', say: `Every roof is settled. ${water} units of water stay.`, view: view() };
    return water;
  },
});
