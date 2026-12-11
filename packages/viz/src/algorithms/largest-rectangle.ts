import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const largestRectangle = defineAlgorithm<{ heights: number[] }>({
  title: 'A bar is finished when a lower one comes',
  python: `
def largest_rectangle(heights: list[int]) -> int:
    stack: list[int] = []  # positions, heights rising
    best = 0
    for right in range(len(heights) + 1):
        height = heights[right] if right < len(heights) else 0
        while stack and heights[stack[-1]] > height:
            tall = heights[stack.pop()]  # @pop
            left = stack[-1] + 1 if stack else 0  # @pop
            best = max(best, tall * (right - left))  # @pop
        stack.append(right)  # @push
    return best  # @end
`,
  typescript: `
function largestRectangle(heights: number[]): number {
  const stack: number[] = []; // positions, heights rising
  let best = 0;
  for (let right = 0; right <= heights.length; right++) {
    const height = heights[right] ?? 0;
    while (stack.length > 0 && heights[stack.at(-1)!] > height) {
      const tall = heights[stack.pop()!]; // @pop
      const left = stack.length > 0 ? stack.at(-1)! + 1 : 0; // @pop
      best = Math.max(best, tall * (right - left)); // @pop
    }
    stack.push(right); // @push
  }
  return best; // @end
}
`,
  call: { python: 'largest_rectangle(heights)', typescript: 'largestRectangle(heights)' },
  input: { heights: [2, 4, 5, 3, 1, 3] },
  alsoCheck: [
    { heights: [] },
    { heights: [4] },
    { heights: [2, 2, 2] },
    { heights: [2, 1, 5, 6, 2, 3] },
  ],
  refuse: ({ heights }) =>
    heights.length > 9 || heights.some((h) => !(h >= 0))
      ? 'Use up to nine heights, none below zero.'
      : undefined,
  legend: { here: 'The new bar', waiting: 'Still open', found: 'The rectangle just measured' },
  *run({ heights }) {
    const n = heights.length;
    const stack: number[] = [];
    let best = 0;
    const view = (right: number, block?: [number, number]) => {
      const tones: Record<number, Tone> = {};
      for (const i of stack) tones[i] = 'waiting';
      if (right < n) tones[right] = 'here';
      if (block) for (let i = block[0]; i <= block[1]; i++) tones[i] = 'found';
      return [
        { kind: 'row' as const, label: 'heights', values: heights, tones, heights: true },
        {
          kind: 'stack' as const,
          label: 'stack: open bars',
          items: stack.filter((i) => i < n).map((i) => heights[i] as number),
        },
        { kind: 'vars' as const, items: [['best', best]] as [string, number][] },
      ];
    };
    for (let right = 0; right <= n; right++) {
      const height = heights[right] ?? 0;
      while (stack.length && (heights[stack.at(-1) as number] as number) > height) {
        const tall = heights[stack.pop() as number] as number;
        const left = stack.length ? (stack.at(-1) as number) + 1 : 0;
        const width = right - left;
        best = Math.max(best, tall * width);
        yield {
          at: 'pop',
          say: `${right < n ? `${height} is lower than ${tall}` : 'The list is over'}, so the bar of ${tall} can't go on. It spans ${width}: ${tall} × ${width} = ${tall * width}.`,
          view: view(right, [left, right - 1]),
          row: {
            'New bar': right < n ? height : 'end',
            Closed: tall,
            Width: width,
            Area: tall * width,
            Best: best,
          },
        };
      }
      stack.push(right);
      if (right < n) {
        yield {
          at: 'push',
          say: `The bar of ${height} is open. We'll see how far it reaches.`,
          view: view(right),
          row: { 'New bar': height, Closed: '', Width: '', Area: '', Best: best },
        };
      }
    }
    yield { at: 'end', say: `The largest rectangle has an area of ${best}.`, view: view(n) };
    return best;
  },
});
