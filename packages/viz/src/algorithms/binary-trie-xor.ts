import { defineAlgorithm } from '../define';
import type { Tone, TreeItem, Value } from '../views';

export const binaryTrieXor = defineAlgorithm<{ nums: number[] }>({
  title: 'Greedily pick the opposite bit from the top down',
  python: `
class BitNode:
    def __init__(self) -> None:
        self.children: list[BitNode | None] = [None, None]

def max_xor(nums: list[int]) -> int:
    if len(nums) < 2 or max(nums) == 0:
        return 0  # @trivial
    high_bit = max(nums).bit_length() - 1
    root = BitNode()
    best = 0
    for x in nums:
        node = root  # @insert
        for b in range(high_bit, -1, -1):  # @insert
            bit = (x >> b) & 1
            if node.children[bit] is None:
                node.children[bit] = BitNode()
            node = node.children[bit]  # @insert

        node = root
        current = 0
        for b in range(high_bit, -1, -1):
            bit = (x >> b) & 1
            want = 1 - bit
            if node.children[want] is not None:
                current |= 1 << b  # @hit
                node = node.children[want]  # @hit
            else:
                node = node.children[bit]  # @miss
        best = max(best, current)  # @best
    return best  # @end
`,
  typescript: `
class BitNode {
  children: [BitNode | null, BitNode | null] = [null, null];
}

function maxXor(nums: number[]): number {
  if (nums.length < 2) return 0; // @trivial
  let largest = 0;
  for (const x of nums) if (x > largest) largest = x;
  if (largest === 0) return 0; // @trivial
  const highBit = Math.floor(Math.log2(largest));

  const root = new BitNode();
  let best = 0;
  for (const x of nums) {
    let node = root; // @insert
    for (let b = highBit; b >= 0; b--) { // @insert
      const bit = (x >>> b) & 1;
      if (node.children[bit] === null) node.children[bit] = new BitNode();
      node = node.children[bit]!; // @insert
    }

    node = root;
    let current = 0;
    for (let b = highBit; b >= 0; b--) {
      const bit = (x >>> b) & 1;
      const want = 1 - bit;
      if (node.children[want] !== null) {
        current += 2 ** b; // @hit
        node = node.children[want]!; // @hit
      } else {
        node = node.children[bit]!; // @miss
      }
    }
    if (current > best) best = current; // @best
  }
  return best; // @end
}
`,
  call: { python: 'max_xor(nums)', typescript: 'maxXor(nums)' },
  input: { nums: [3, 5, 6, 2] },
  alsoCheck: [{ nums: [0] }, { nums: [5, 5] }, { nums: [0, 7] }, { nums: [3, 10, 5, 25, 2, 8] }],
  refuse: ({ nums }) =>
    nums.length < 1 || nums.length > 6 || nums.some((n) => !Number.isInteger(n) || n < 0 || n > 31)
      ? 'Use 1 to 6 whole numbers from 0 to 31.'
      : undefined,
  legend: {
    here: 'Current node / number',
    lit: 'Inserted path',
    found: 'Opposite bit found (XOR = 1)',
    waiting: 'Only same bit available (XOR = 0)',
  },
  *run({ nums }) {
    const largest = Math.max(0, ...nums);
    if (nums.length < 2 || largest === 0) {
      yield {
        at: 'trivial',
        say:
          nums.length < 2
            ? 'With fewer than two numbers, the maximum XOR is 0.'
            : 'Every number is 0, so the maximum XOR is 0.',
        view: [
          { kind: 'row' as const, label: 'nums', values: nums },
          {
            kind: 'tree' as const,
            label: 'binary trie (left = 0, right = 1)',
            nodes: [{ id: 'b', value: 'root' }],
          },
          {
            kind: 'vars' as const,
            items: [
              ['x', '-'],
              ['bit', '-'],
              ['current XOR', 0],
              ['best', 0],
            ] as [string, Value][],
          },
        ],
      };
      return 0;
    }

    const highBit = Math.floor(Math.log2(largest));
    const width = highBit + 1;
    const toBits = (n: number) => n.toString(2).padStart(width, '0');

    // Pre-collect all paths so tree layout stays completely fixed.
    const allPaths = new Set<string>(['']);
    const leafValue = new Map<string, number>();
    for (const x of nums) {
      const bits = toBits(x);
      for (let len = 1; len <= width; len++) allPaths.add(bits.slice(0, len));
      leafValue.set(bits, x);
    }
    const sortedPaths = [...allPaths].toSorted();
    const built = new Set<string>(['']);

    const drawNodes = (tones: Record<string, Tone>): TreeItem[] =>
      sortedPaths.map((path) => {
        const last = path.at(-1);
        const hidden = !built.has(path);
        const val = leafValue.get(path);
        return {
          id: `b${path}`,
          value: last ?? 'root',
          parent: path ? `b${path.slice(0, -1)}` : undefined,
          side: last === '0' ? 'left' : last === '1' ? 'right' : undefined,
          tone: tones[path],
          note: !hidden && val !== undefined ? String(val) : undefined,
          hidden,
        };
      });

    let best = 0;
    const view = (
      activeIndex: number,
      tones: Record<string, Tone>,
      xLabel: Value,
      bitLabel: Value,
      current: Value,
    ) => {
      const rowTones: Record<number, Tone> = {};
      for (let i = 0; i < activeIndex; i++) rowTones[i] = 'lit';
      if (activeIndex >= 0 && activeIndex < nums.length) rowTones[activeIndex] = 'here';
      return [
        { kind: 'row' as const, label: 'nums', values: nums, tones: rowTones },
        {
          kind: 'tree' as const,
          label: 'binary trie (left = 0, right = 1)',
          nodes: drawNodes(tones),
        },
        {
          kind: 'vars' as const,
          items: [
            ['x', xLabel],
            ['bit', bitLabel],
            ['current XOR', current],
            ['best', best],
          ] as [string, Value][],
        },
      ];
    };

    for (const [idx, x] of nums.entries()) {
      const bits = toBits(x);
      const insertTones: Record<string, Tone> = { '': 'lit' };
      for (let len = 1; len <= width; len++) {
        const p = bits.slice(0, len);
        built.add(p);
        insertTones[p] = len === width ? 'here' : 'lit';
      }
      yield {
        at: 'insert',
        say: `Insert ${x} (${bits}) from the highest bit down to bit 0.`,
        view: view(idx, insertTones, `${x} (${bits})`, '-', 0),
      };

      let path = '';
      let current = 0;
      const queryTones: Record<string, Tone> = { '': 'here' };
      for (let b = highBit; b >= 0; b--) {
        const bit = (x >>> b) & 1;
        const want = 1 - bit;
        const wantPath = `${path}${want}`;
        const samePath = `${path}${bit}`;
        const tookOpposite = built.has(wantPath);
        path = tookOpposite ? wantPath : samePath;
        if (tookOpposite) current += 2 ** b;
        queryTones[path] = tookOpposite ? 'found' : 'waiting';
        const isLast = b === 0;
        if (isLast && current > best) best = current;
        const partner = isLast ? (leafValue.get(path) ?? 0) : undefined;
        yield {
          at: isLast ? [tookOpposite ? 'hit' : 'miss', 'best'] : tookOpposite ? 'hit' : 'miss',
          say: tookOpposite
            ? `Bit ${b} of ${x} is ${bit}: branch ${want} exists! Lock in 2^${b} = ${2 ** b} (XOR = ${current}).${isLast ? ` Best partner for ${x} is ${partner} (${x} ^ ${partner} = ${current}).` : ''}`
            : `Bit ${b} of ${x} is ${bit}: no branch ${want}, so follow ${bit} (XOR stays ${current}).${isLast ? ` Best partner for ${x} is ${partner} (${x} ^ ${partner} = ${current}).` : ''}`,
          view: view(
            idx,
            { ...queryTones },
            `${x} (${bits})`,
            `b=${b} (${bit}→want ${want})`,
            current,
          ),
          ...(isLast
            ? {
                row: {
                  x: `${x} (${bits})`,
                  Partner: partner ?? 0,
                  'x ^ partner': current,
                  best,
                },
              }
            : {}),
        };
      }
    }

    yield {
      at: 'end',
      say: `Finished all ${nums.length} numbers. The largest pair XOR is ${best}.`,
      view: view(nums.length, {}, '-', '-', best),
    };
    return best;
  },
});
