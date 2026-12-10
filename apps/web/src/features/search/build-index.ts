import { type Chapter, type Problem, topics } from '@lt/content';
import { splitSections } from '../reader/sections';

export interface SearchDoc {
  id: string;
  href: string;
  title: string;
  context: string;
  text: string;
}

export function buildSearchDocs(chapters: Chapter[], problems: Problem[]): SearchDoc[] {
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
  const problemDocs = problems.map((p) => ({
    id: `/problems/${p.slug}`,
    href: `/problems/${p.slug}`,
    title: p.title,
    context: `Problem · ${p.difficulty}`,
    text: `${p.number ?? ''} ${p.pattern}`,
  }));
  return [...topicDocs, ...sectionDocs, ...problemDocs];
}
