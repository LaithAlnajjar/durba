import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const productExceptSelf = defineAlgorithm<{ nums: number[] }>({
  title: 'Everything to the left, times everything to the right',
  python: `
def product_except_self(nums: list[int]) -> list[int]:
    result = [1] * len(nums)
    product = 1
    for i in range(len(nums)):
        result[i] = product  # @left
        product *= nums[i]  # @left
    product = 1  # @turn
    for i in range(len(nums) - 1, -1, -1):
        result[i] *= product  # @right
        product *= nums[i]  # @right
    return result  # @end
`,
  typescript: `
function productExceptSelf(nums: number[]): number[] {
  const result = Array<number>(nums.length).fill(1);
  let product = 1;
  for (let i = 0; i < nums.length; i++) {
    result[i] = product; // @left
    product *= nums[i]; // @left
  }
  product = 1; // @turn
  for (let i = nums.length - 1; i >= 0; i--) {
    result[i] *= product; // @right
    product *= nums[i]; // @right
  }
  return result; // @end
}
`,
  call: { python: 'product_except_self(nums)', typescript: 'productExceptSelf(nums)' },
  input: { nums: [2, 3, 5, 4] },
  alsoCheck: [{ nums: [4, 7, 1, 2] }, { nums: [1, 0, 5] }, { nums: [0, 0, 2] }],
  refuse: ({ nums }) =>
    nums.length > 8 || nums.some((n) => n < 0)
      ? 'Use up to eight numbers, none below zero.'
      : undefined,
  legend: { here: 'Being filled in', found: 'Finished' },
  *run({ nums }) {
    const result: (number | null)[] = nums.map(() => null);
    let product = 1;
    const view = (i: number | undefined, done: number) => {
      const tones: Record<number, Tone> = {};
      for (let k = done; k < nums.length; k++) tones[k] = 'found';
      if (i !== undefined) tones[i] = 'here';
      return [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones: i === undefined ? {} : { [i]: 'here' as const },
        },
        { kind: 'row' as const, label: 'result', values: result, tones },
        { kind: 'vars' as const, items: [['product', product]] as [string, number][] },
      ];
    };
    const last = nums.length;
    for (const [i, n] of nums.entries()) {
      const before = product;
      result[i] = before;
      product *= n;
      yield {
        at: 'left',
        say: `Everything left of ${n} multiplies to ${before}. Write that down, then take ${n} along: ${product}.`,
        view: view(i, last),
        row: { Pass: 'left to right', Number: n, 'Product before': before, Result: before },
      };
    }
    product = 1;
    yield {
      at: 'turn',
      say: 'Now the same from the right. Start again with 1.',
      view: view(undefined, last),
    };
    for (let i = nums.length - 1; i >= 0; i--) {
      const n = nums[i] as number;
      const before = product;
      const left = result[i] as number;
      result[i] = left * before;
      product *= n;
      yield {
        at: 'right',
        say: `Everything right of ${n} multiplies to ${before}. So its answer is ${left} × ${before} = ${left * before}.`,
        view: view(i, i + 1),
        row: { Pass: 'right to left', Number: n, 'Product before': before, Result: left * before },
      };
    }
    yield {
      at: 'end',
      say: 'Every place holds the product of all the others.',
      view: view(undefined, 0),
    };
    return result;
  },
});
