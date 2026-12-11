import GithubSlugger from 'github-slugger';

export interface Section {
  /** Same id rehype-slug puts on the heading. Empty for text before the first heading. */
  id: string;
  title: string;
  level: number;
  text: string;
}

/** The text before the first heading. It has no heading id of its own. */
export const START = 'start';

/** The parts of a guide that can be read and lit: its start and each main heading. */
export function mainSections(body: string): string[] {
  return [START, ...splitSections(body).flatMap((s) => (s.id && s.level === 2 ? s.id : []))];
}

/** Splits guide source at its headings. Feeds both the table of contents and search. */
export function splitSections(body: string): Section[] {
  const slugger = new GithubSlugger();
  const sections: Section[] = [{ id: '', title: '', level: 1, text: '' }];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) {
      fenced = !fenced;
      continue;
    }
    const heading = fenced ? null : /^(#{2,6})\s+(.+?)\s*$/.exec(line);
    if (heading) {
      const title = plain(heading[2] ?? '');
      sections.push({ id: slugger.slug(title), title, level: heading[1]?.length ?? 2, text: '' });
      continue;
    }
    const current = sections.at(-1);
    if (current) current.text += `${fenced ? line : plain(line)}\n`;
  }
  return sections;
}

function plain(line: string): string {
  return line
    .replace(/<SelfTest question="([^"]*)">/g, '$1')
    .replace(/<\/?[A-Z][^>]*>/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`|$]/g, '')
    .replace(/:?-{3,}:?/g, '');
}
