import {
  type Chapter,
  type CheatSheet,
  type Company,
  companySlug,
  type Design,
  findTopic,
  type Problem,
  type Term,
  topics,
} from '@lt/content';
import { splitSections } from '@/shared/sections';

export interface SearchDoc {
  id: string;
  href: string;
  title: string;
  context: string;
  text: string;
}

export function buildSearchDocs(
  chapters: Chapter[],
  cheatSheets: CheatSheet[],
  problems: Problem[],
  designs: Design[],
  companies: Company[],
  glossary: Term[],
): SearchDoc[] {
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
  const cheatSheetDocs = cheatSheets.map((s) => ({
    id: s.href,
    href: s.href,
    title: `${findTopic(s.topic)?.title} cheat sheet`,
    context: 'Cheat sheet',
    text: s.patterns.map((p) => `${p.clue} ${p.approach}`).join(' '),
  }));
  const problemDocs = problems.map((p) => ({
    id: `/problems/${p.slug}`,
    href: `/problems/${p.slug}`,
    title: p.title,
    context: `Problem · ${p.difficulty}`,
    text: `${p.number ?? ''} ${p.pattern}`,
  }));
  const designDocs = designs.map((d) => ({
    id: d.href,
    href: d.href,
    title: d.title,
    context: 'System design problem',
    text: `${d.summary} ${d.prompt}`,
  }));
  const companyDocs = companies.map(({ name }) => ({
    id: `/companies/${companySlug(name)}`,
    href: `/companies/${companySlug(name)}`,
    title: name,
    context: 'Company',
    text: 'interview questions asked',
  }));
  const termDocs = glossary.map(({ word, meaning, href }) => ({
    id: `glossary:${word}`,
    href,
    title: word,
    context: 'Glossary',
    text: meaning,
  }));
  return [
    ...topicDocs,
    ...sectionDocs,
    ...cheatSheetDocs,
    ...problemDocs,
    ...designDocs,
    ...companyDocs,
    ...termDocs,
  ];
}
