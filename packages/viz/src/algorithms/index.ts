import type { Algorithm } from '../define';
import { bestTrade } from './best-trade';
import { hasDuplicate } from './has-duplicate';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'best-trade': bestTrade,
  'has-duplicate': hasDuplicate,
};
