import { join } from 'node:path';
import { allChapters, type Chapter } from '@lt/content';

let cached: Chapter[] | undefined;

/** All written chapters in study order. Read at build time; re-read on each request in dev. */
export function getChapters(): Chapter[] {
  if (cached && process.env.NODE_ENV === 'production') return cached;
  cached = allChapters(join(process.cwd(), '../../packages/content/guides'));
  return cached;
}
