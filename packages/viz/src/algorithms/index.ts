import type { Algorithm } from '../define';
import { bestTrade } from './best-trade';
import { fibonacciCalls } from './fibonacci-calls';
import { growingArray } from './growing-array';
import { hasDuplicate } from './has-duplicate';
import { insertAndShift } from './insert-and-shift';
import { insertionSort } from './insertion-sort';
import { mergeSorted } from './merge-sorted';
import { rotateImage } from './rotate-image';
import { spiralOrder } from './spiral-order';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'best-trade': bestTrade,
  'fibonacci-calls': fibonacciCalls,
  'growing-array': growingArray,
  'has-duplicate': hasDuplicate,
  'insert-and-shift': insertAndShift,
  'insertion-sort': insertionSort,
  'merge-sorted': mergeSorted,
  'rotate-image': rotateImage,
  'spiral-order': spiralOrder,
};
