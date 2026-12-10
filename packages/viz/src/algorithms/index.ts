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
import { mostWater } from './most-water';
import { pairInSorted } from './pair-in-sorted';
import { rotateImage } from './rotate-image';
import { sortColors } from './sort-colors';
import { spiralOrder } from './spiral-order';
import { threeSum } from './three-sum';
import { topKFrequent } from './top-k-frequent';
import { trapRain } from './trap-rain';
import { twoSum } from './two-sum';
import { uniqueSorted } from './unique-sorted';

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
  'most-water': mostWater,
  'pair-in-sorted': pairInSorted,
  'rotate-image': rotateImage,
  'sort-colors': sortColors,
  'spiral-order': spiralOrder,
  'three-sum': threeSum,
  'top-k-frequent': topKFrequent,
  'trap-rain': trapRain,
  'two-sum': twoSum,
  'unique-sorted': uniqueSorted,
};
