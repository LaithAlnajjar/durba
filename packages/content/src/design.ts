import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import { designKinds } from './design-interview';

const designSchema = z.object({
  title: z.string().min(1),
  kind: z.enum(designKinds),
  /** What it trains, for the list. */
  summary: z.string().min(1),
  /** What an interviewer would say, and nothing more. */
  prompt: z.string().min(1),
  /** Answers to the questions you should ask, to open one at a time. */
  answers: z.array(z.object({ ask: z.string(), answer: z.string() })).min(1),
  /** Topics worth reading first. */
  uses: z.array(z.string()).default([]),
  status: z.enum(['draft', 'ready']),
});

/** A system design problem with a worked design. */
export interface Design extends z.infer<typeof designSchema> {
  slug: string;
  file: string;
  href: string;
  /** The worked design, one part per stage of the interview. */
  stages: { title: string; body: string }[];
  body: string;
}

const FILE = /^(\d+)-([a-z0-9-]+)\.mdx$/;

/** Every design problem, in the order to practise them. */
export function allDesigns(designsDir: string): Design[] {
  return readdirSync(designsDir)
    .sort()
    .map((file) => {
      const slug = FILE.exec(file)?.[2];
      if (!slug) throw new Error(`Unexpected design file name: ${file}`);
      const { data, content } = matter(readFileSync(join(designsDir, file), 'utf8'));
      const parsed = designSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error(`Bad frontmatter in ${file}:\n${z.prettifyError(parsed.error)}`);
      }
      const stages = splitStages(content);
      return { ...parsed.data, slug, file, href: `/design/${slug}`, stages, body: content };
    });
}

/** Cuts at the main headings, but not at a `##` inside code. */
export function splitStages(body: string): Design['stages'] {
  const stages: { title: string; lines: string[] }[] = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    const title = fenced ? undefined : /^## (.+)$/.exec(line)?.[1];
    if (title) stages.push({ title, lines: [] });
    else stages.at(-1)?.lines.push(line);
  }
  return stages.map(({ title, lines }) => ({ title, body: lines.join('\n').trim() }));
}
