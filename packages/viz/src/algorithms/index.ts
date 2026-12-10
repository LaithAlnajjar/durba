import type { Algorithm } from '../define';
import { hasDuplicate } from './has-duplicate';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'has-duplicate': hasDuplicate,
};
