import type { Algorithm } from '../define';
import { bestTrade } from './best-trade';
import { fibonacciCalls } from './fibonacci-calls';
import { groupAnagrams } from './group-anagrams';
import { growingArray } from './growing-array';
import { hasDuplicate } from './has-duplicate';
import { insertAndShift } from './insert-and-shift';
import { insertionSort } from './insertion-sort';
import { longestConsecutive } from './longest-consecutive';
import { mergeSorted } from './merge-sorted';
import { rotateImage } from './rotate-image';
import { spiralOrder } from './spiral-order';
import { topKFrequent } from './top-k-frequent';
import { twoSum } from './two-sum';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'best-trade': bestTrade,
  'fibonacci-calls': fibonacciCalls,
  'group-anagrams': groupAnagrams,
  'growing-array': growingArray,
  'has-duplicate': hasDuplicate,
  'insert-and-shift': insertAndShift,
  'insertion-sort': insertionSort,
  'longest-consecutive': longestConsecutive,
  'merge-sorted': mergeSorted,
  'rotate-image': rotateImage,
  'spiral-order': spiralOrder,
  'top-k-frequent': topKFrequent,
  'two-sum': twoSum,
};
