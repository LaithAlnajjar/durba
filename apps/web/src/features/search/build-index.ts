import { type Chapter, topics } from '@lt/content';
import { splitSections } from '../reader/sections';

export interface SearchDoc {
  id: string;
  href: string;
  title: string;
  context: string;
  text: string;
}

export function buildSearchDocs(chapters: Chapter[]): SearchDoc[] {
  const topicDocs = topics.map((t) => ({
    id: `/learn/${t.slug}`,
    href: `/learn/${t.slug}`,
    title: t.title,
    context: 'Topic',
    text: `${t.summary} ${t.outline.join(' ')}`,
  }));
  const sectionDocs = chapters.flatMap((c) =>
    splitSections(c.body).map((s) => {
      const href = s.id ? `${c.href}#${s.id}` : c.href;
      return {
        id: href,
        href,
        title: s.title || c.title,
        context: s.title ? c.title : 'Chapter',
        text: s.text.trim(),
      };
    }),
  );
  return [...topicDocs, ...sectionDocs];
}
