import { join } from 'node:path';
import { allChapters, allCheatSheets, type Chapter, type CheatSheet } from '@lt/content';
import type { WrittenChapter } from './progress/chapters';
import { mainSections } from './sections';

const dir = join(process.cwd(), '../../packages/content/guides');

let chapters: Chapter[] | undefined;
let cheatSheets: CheatSheet[] | undefined;

// Both are read at build time, and again on each request in dev.

/** All written chapters in study order. */
export function getChapters(): Chapter[] {
  if (!chapters || process.env.NODE_ENV !== 'production') chapters = allChapters(dir);
  return chapters;
}

/** All written cheat sheets in study order. */
export function getCheatSheets(): CheatSheet[] {
  if (!cheatSheets || process.env.NODE_ENV !== 'production') cheatSheets = allCheatSheets(dir);
  return cheatSheets;
}

/** The same chapters without their text, small enough to send to the browser. */
export function getWrittenChapters(): WrittenChapter[] {
  return getChapters().map(({ topic, slug, title, href, body }) => ({
    topic,
    slug,
    title,
    href,
    sections: mainSections(body),
  }));
}
