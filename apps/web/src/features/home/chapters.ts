import { getChapters } from '@/shared/guides';
import { mainSections, splitSections } from '@/shared/sections';
import type { HomeChapter } from './home-rules';

/** Every written chapter, with what home says about the one you're in. */
export function getHomeChapters(): HomeChapter[] {
  return getChapters().map(({ topic, slug, title, href, minutes, body }) => {
    const headings = new Map(splitSections(body).map((s) => [s.id, s.title]));
    const sections = mainSections(body);
    return {
      topic,
      slug,
      title,
      href,
      minutes,
      sections,
      headings: sections.map((id) => headings.get(id) ?? ''),
    };
  });
}
