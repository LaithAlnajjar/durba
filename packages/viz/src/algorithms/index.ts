import type { Algorithm } from '../define';
import { bestTrade } from './best-trade';
import { bestWindowSum } from './best-window-sum';
import { blockSum } from './block-sum';
import { countAtMost } from './count-at-most';
import { fibonacciCalls } from './fibonacci-calls';
import { groupAnagrams } from './group-anagrams';
import { growingArray } from './growing-array';
import { hasDuplicate } from './has-duplicate';
import { insertAndShift } from './insert-and-shift';
import { insertionSort } from './insertion-sort';
import { longestConsecutive } from './longest-consecutive';
import { longestUnique } from './longest-unique';
import { mergeSorted } from './merge-sorted';
import { minimumWindow } from './minimum-window';
import { mostWater } from './most-water';
import { pairInSorted } from './pair-in-sorted';
import { productExceptSelf } from './product-except-self';
import { rangeSum } from './range-sum';
import { rangeUpdates } from './range-updates';
import { rotateImage } from './rotate-image';
import { shortestWithSum } from './shortest-with-sum';
import { sortColors } from './sort-colors';
import { spiralOrder } from './spiral-order';
import { sumEqualsK } from './sum-equals-k';
import { threeSum } from './three-sum';
import { topKFrequent } from './top-k-frequent';
import { trapRain } from './trap-rain';
import { twoSum } from './two-sum';
import { uniqueSorted } from './unique-sorted';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'best-trade': bestTrade,
  'best-window-sum': bestWindowSum,
  'block-sum': blockSum,
  'count-at-most': countAtMost,
  'fibonacci-calls': fibonacciCalls,
  'group-anagrams': groupAnagrams,
  'growing-array': growingArray,
  'has-duplicate': hasDuplicate,
  'insert-and-shift': insertAndShift,
  'insertion-sort': insertionSort,
  'longest-consecutive': longestConsecutive,
  'longest-unique': longestUnique,
  'merge-sorted': mergeSorted,
  'minimum-window': minimumWindow,
  'most-water': mostWater,
  'pair-in-sorted': pairInSorted,
  'product-except-self': productExceptSelf,
  'range-sum': rangeSum,
  'range-updates': rangeUpdates,
  'rotate-image': rotateImage,
  'shortest-with-sum': shortestWithSum,
  'sort-colors': sortColors,
  'spiral-order': spiralOrder,
  'sum-equals-k': sumEqualsK,
  'three-sum': threeSum,
  'top-k-frequent': topKFrequent,
  'trap-rain': trapRain,
  'two-sum': twoSum,
  'unique-sorted': uniqueSorted,
};
