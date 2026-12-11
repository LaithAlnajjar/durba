import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const growingArray = defineAlgorithm<{ values: number[] }>({
  title: 'An array that doubles when it is full',
  python: `
def append_all(values: list[int]) -> int:
    slots: list[int | None] = [None]  # @start
    size = 0  # @start
    copies = 0  # @start
    for value in values:
        if size == len(slots):
            bigger: list[int | None] = [None] * (2 * size)  # @grow
            for i in range(size):  # @grow
                bigger[i] = slots[i]  # @grow
                copies += 1  # @grow
            slots = bigger  # @grow
        slots[size] = value  # @store
        size += 1  # @store
    return copies  # @end
`,
  typescript: `
function appendAll(values: number[]): number {
  let slots: (number | null)[] = [null]; // @start
  let size = 0; // @start
  let copies = 0; // @start
  for (const value of values) {
    if (size === slots.length) {
      const bigger: (number | null)[] = Array(2 * size).fill(null); // @grow
      for (let i = 0; i < size; i++) { // @grow
        bigger[i] = slots[i]; // @grow
        copies++; // @grow
      } // @grow
      slots = bigger; // @grow
    }
    slots[size] = value; // @store
    size++; // @store
  }
  return copies; // @end
}
`,
  call: { python: 'append_all(values)', typescript: 'appendAll(values)' },
  input: { values: [7, 2, 9, 4, 1, 8, 3, 6, 5] },
  alsoCheck: [{ values: [] }, { values: [3] }, { values: [3, 1, 4, 1, 5] }],
  refuse: ({ values }) => (values.length > 16 ? 'Use up to sixteen values.' : undefined),
  legend: { here: 'Just stored', lit: 'Copied to the new array' },
  *run({ values }) {
    let slots: Value[] = [null];
    let size = 0;
    let copies = 0;
    const view = (tones: Record<number, Tone> = {}) => [
      { kind: 'row' as const, label: 'slots', values: slots, tones },
      {
        kind: 'vars' as const,
        items: [
          ['size', size],
          ['copies', copies],
        ] as [string, number][],
      },
    ];

    yield { at: 'start', say: 'The array starts with one empty slot.', view: view() };
    for (const value of values) {
      let moved = 0;
      if (size === slots.length) {
        moved = size;
        slots = [...slots, ...Array<null>(size).fill(null)];
        copies += size;
        yield {
          at: 'grow',
          say: `Full. Make an array of ${slots.length} slots and copy ${size === 1 ? 'the one value' : `all ${size} values`} across.`,
          view: view(Object.fromEntries(Array.from({ length: size }, (_, i) => [i, 'lit']))),
        };
      }
      slots[size] = value;
      size++;
      yield {
        at: 'store',
        say: `Store ${value} in slot ${size - 1}. ${moved ? 'There is room again.' : 'There was room, so nothing had to move.'}`,
        view: view({ [size - 1]: 'here' }),
        row: {
          Append: value,
          'Copied first': moved,
          'Slots after': slots.length,
          'Copies so far': copies,
        },
      };
    }
    yield {
      at: 'end',
      say: `${size} appends needed ${copies} copies in total.`,
      view: view(),
    };
    return copies;
  },
});
