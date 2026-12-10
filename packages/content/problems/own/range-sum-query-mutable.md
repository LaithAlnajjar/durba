---
number: 307
title: Range Sum Query - Mutable
difficulty: Medium
pattern: Range Trees
summary: 'Build a structure over a list with two actions: `update(index, val)` gives one place a new value, and `sumRange(left, right)` returns the sum from `left` to `right`, both included.'
example: { input: 'nums = [1, 3, 5]: sumRange(0, 2), update(1, 2), sumRange(0, 2)', output: '9, then 8' }
complexity: 'Aim for `O(log n)` for both actions.'
hints:
  - 'Prefix sums answer at once. What goes wrong when a number changes?'
  - 'What if you only keep the sums of some blocks? Which ones would you need so that few have to be repaired?'
  - 'In a Fenwick tree, the size of the block at position `i` is the lowest 1 of `i`.'
---
## 1. Blocks of the Square Root

### Intuition

Cut the list into blocks of about $\sqrt{n}$ numbers, and keep the sum of each. A change repairs a single block. A question adds up the whole blocks in the middle, and the single numbers at the two ends.

It's easy to think of and easy to write, and for 30,000 numbers, it's quick enough.

### Algorithm

1. Choose the block size, and add up each block.
2. To change a number, add the difference to its block.
3. To ask, walk from `left` to `right`. Where a whole block fits, jump over it.

::tabs-start

```python
class NumArray:
    def __init__(self, nums: List[int]):
        self.nums = nums
        self.size = int(len(nums) ** 0.5) + 1
        self.sums = [sum(nums[i:i + self.size]) for i in range(0, len(nums), self.size)]

    def update(self, index: int, val: int) -> None:
        self.sums[index // self.size] += val - self.nums[index]
        self.nums[index] = val

    def sumRange(self, left: int, right: int) -> int:
        total = 0
        while left <= right:
            if left % self.size == 0 and left + self.size - 1 <= right:
                total += self.sums[left // self.size]
                left += self.size
            else:
                total += self.nums[left]
                left += 1
        return total
```

```python check
a = NumArray([1, 3, 5])
assert a.sumRange(0, 2) == 9
a.update(1, 2)
assert a.sumRange(0, 2) == 8 and a.sumRange(1, 1) == 2
```

```typescript
class NumArray {
    private readonly size: number;
    private readonly sums: number[] = [];
    private readonly nums: number[];

    constructor(nums: number[]) {
        this.nums = nums;
        this.size = Math.floor(Math.sqrt(nums.length)) + 1;
        for (const [i, n] of nums.entries()) {
            const block = Math.floor(i / this.size);
            this.sums[block] = (this.sums[block] ?? 0) + n;
        }
    }

    update(index: number, val: number): void {
        this.sums[Math.floor(index / this.size)] += val - this.nums[index];
        this.nums[index] = val;
    }

    sumRange(left: number, right: number): number {
        let total = 0;
        while (left <= right) {
            if (left % this.size === 0 && left + this.size - 1 <= right) {
                total += this.sums[left / this.size];
                left += this.size;
            } else {
                total += this.nums[left++];
            }
        }
        return total;
    }
}
```

```typescript check
const a = new NumArray([1, 3, 5]);
assert.equal(a.sumRange(0, 2), 9);
a.update(1, 2);
assert.deepEqual([a.sumRange(0, 2), a.sumRange(1, 1)], [8, 2]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for a change and $O(\sqrt{n})$ for a question
- Space complexity: $O(\sqrt{n})$ extra

## 2. Fenwick Tree

### Intuition

Use blocks of different sizes. At each position `i`, counted from 1, one block ends. Its size is the lowest 1 in `i`.

- The sum of the first `i`: take the block at `i`, then remove the lowest 1 from `i`, and continue until 0.
- A change at `i`: repair the block at `i`, then add the lowest 1 to `i`, and continue until the end.

The sum from `left` to `right` is the difference of two such sums.

### Algorithm

1. Build the tree by adding every number.
2. For `update`, add the **difference** between the new and the old value.
3. For `sumRange`, take the sum of the first `right + 1`, minus the sum of the first `left`.

::tabs-start

```python
class NumArray:
    def __init__(self, nums: List[int]):
        self.nums = [0] * len(nums)
        self.blocks = [0] * (len(nums) + 1)
        for i, n in enumerate(nums):
            self.update(i, n)

    def update(self, index: int, val: int) -> None:
        change = val - self.nums[index]
        self.nums[index] = val
        i = index + 1
        while i < len(self.blocks):
            self.blocks[i] += change
            i += i & -i

    def sumRange(self, left: int, right: int) -> int:
        return self._first(right + 1) - self._first(left)

    def _first(self, i: int) -> int:
        total = 0
        while i > 0:
            total += self.blocks[i]
            i -= i & -i
        return total
```

```python check
import random
nums = [random.randint(-9, 9) for _ in range(20)]
a = NumArray(nums[:])
for _ in range(200):
    i, v = random.randrange(20), random.randint(-9, 9)
    nums[i] = v
    a.update(i, v)
    l, r = sorted(random.choices(range(20), k=2))
    assert a.sumRange(l, r) == sum(nums[l:r + 1])
```

```typescript
class NumArray {
    private readonly nums: number[];
    private readonly blocks: number[];

    constructor(nums: number[]) {
        this.nums = new Array(nums.length).fill(0);
        this.blocks = new Array(nums.length + 1).fill(0);
        nums.forEach((n, i) => this.update(i, n));
    }

    update(index: number, val: number): void {
        const change = val - this.nums[index];
        this.nums[index] = val;
        for (let i = index + 1; i < this.blocks.length; i += i & -i) this.blocks[i] += change;
    }

    sumRange(left: number, right: number): number {
        return this.first(right + 1) - this.first(left);
    }

    private first(i: number): number {
        let total = 0;
        for (; i > 0; i -= i & -i) total += this.blocks[i];
        return total;
    }
}
```

```typescript check
const a = new NumArray([1, 3, 5]);
assert.equal(a.sumRange(0, 2), 9);
a.update(1, 2);
assert.deepEqual([a.sumRange(0, 2), a.sumRange(1, 1), a.sumRange(0, 0)], [8, 2, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\log n)$ for both actions, and $O(n \log n)$ to build
- Space complexity: $O(n)$

## Common Pitfalls

### Adding the new value

The tree only knows "add". So work out the difference first, and then store the new value. If you store it first, the difference is always 0.

### Positions from 0

The task counts from 0, the tree from 1. Shift in one place only, when entering the tree.
