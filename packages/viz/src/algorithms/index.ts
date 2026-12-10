import type { Algorithm } from '../define';
import { bestTrade } from './best-trade';
import { fibonacciCalls } from './fibonacci-calls';
import { growingArray } from './growing-array';
import { hasDuplicate } from './has-duplicate';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'best-trade': bestTrade,
  'fibonacci-calls': fibonacciCalls,
  'growing-array': growingArray,
  'has-duplicate': hasDuplicate,
};
