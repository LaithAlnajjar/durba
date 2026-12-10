import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const windowMaximum = defineAlgorithm<{ nums: number[]; k: number }>({
  title: 'A queue of possible maximums',
  python: `
from collections import deque

def window_maximum(nums: list[int], k: int) -> list[int]:
    queue: deque[int] = deque()  # positions, values falling
    result = []
    for right, n in enumerate(nums):
        while queue and nums[queue[-1]] <= n:
            queue.pop()  # @pop
        queue.append(right)  # @push
        if queue[0] <= right - k:
            queue.popleft()  # @expire
        if right >= k - 1:
            result.append(nums[queue[0]])  # @answer
    return result  # @end
`,
  typescript: `
function windowMaximum(nums: number[], k: number): number[] {
  const queue: number[] = []; // positions, values falling
  let front = 0;
  const result: number[] = [];
  for (let right = 0; right < nums.length; right++) {
    while (queue.length > front && nums[queue.at(-1)!] <= nums[right]) {
      queue.pop(); // @pop
    }
    queue.push(right); // @push
    if (queue[front] <= right - k) front++; // @expire
    if (right >= k - 1) result.push(nums[queue[front]]); // @answer
  }
  return result; // @end
}
`,
  call: { python: 'window_maximum(nums, k)', typescript: 'windowMaximum(nums, k)' },
  input: { nums: [4, 2, 1, 3, 5, 2, 1], k: 3 },
  alsoCheck: [
    { nums: [1], k: 1 },
    { nums: [5, 4, 3, 2], k: 2 },
    { nums: [2, 2, 2], k: 2 },
    { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
  ],
  refuse: ({ nums, k }) =>
    nums.length > 9 || k < 1 || k > nums.length
      ? 'Use up to nine numbers, and a k between 1 and their count.'
      : undefined,
  legend: {
    here: 'Just came in',
    waiting: 'Could still be a maximum',
    found: 'The maximum',
    out: 'No chance any more',
  },
  *run({ nums, k }) {
    const queue: number[] = [];
    const result: number[] = [];
    const view = (right: number, answer = false) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i <= right && i < nums.length; i++)
        tones[i] = queue.includes(i) ? 'waiting' : 'out';
      if (right < nums.length) tones[right] = 'here';
      if (answer) tones[queue[0] as number] = 'found';
      const front: Record<number, Tone> = answer ? { 0: 'found' } : {};
      return [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones,
          ...(right < nums.length && { range: { from: Math.max(0, right - k + 1), to: right } }),
        },
        {
          kind: 'queue' as const,
          label: 'queue, front first',
          items: queue.map((i) => nums[i] as number),
          tones: front,
        },
        {
          kind: 'row' as const,
          label: 'result',
          values: [...result, ...Array(nums.length - k + 1 - result.length).fill(null)],
        },
      ];
    };
    for (const [right, n] of nums.entries()) {
      while (queue.length && (nums[queue.at(-1) as number] as number) <= n) {
        const gone = queue.pop() as number;
        yield {
          at: 'pop',
          say: `${n} is at least as large as ${nums[gone]} and stays longer. ${nums[gone]} can never be the maximum again.`,
          view: view(right),
        };
      }
      queue.push(right);
      const expired = (queue[0] as number) <= right - k ? (queue.shift() as number) : undefined;
      const full = right >= k - 1;
      if (full) result.push(nums[queue[0] as number] as number);
      const entry = `${n} joins at the back.`;
      const leaves =
        expired === undefined
          ? ''
          : ` ${nums[expired]} has left the window, so it goes from the front.`;
      yield {
        at: ['push', ...(expired === undefined ? [] : ['expire']), ...(full ? ['answer'] : [])],
        say: `${entry}${leaves} ${full ? `The front, ${nums[queue[0] as number]}, is the maximum.` : 'The window is not full yet.'}`,
        view: view(right, full),
        row: {
          'Comes in': n,
          Queue: queue.map((i) => nums[i]).join(', '),
          Maximum: full ? (nums[queue[0] as number] as number) : '',
        },
      };
    }
    yield { at: 'end', say: 'Every window has its maximum.', view: view(nums.length) };
    return result;
  },
});
