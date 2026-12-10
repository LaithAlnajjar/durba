import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import { findTopic, topics } from './curriculum';

const frontmatterSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  minutes: z.number().int().positive(),
  status: z.enum(['draft', 'ready']),
  /** Credits for adapted or referenced material. */
  sources: z
    .array(z.object({ title: z.string(), url: z.url(), licence: z.string().optional() }))
    .default([]),
});

export interface ChapterMeta extends z.infer<typeof frontmatterSchema> {
  topic: string;
  slug: string;
  order: number;
  /** Path inside the guides folder. */
  file: string;
  href: string;
}

export interface Chapter extends ChapterMeta {
  body: string;
}

const FILE = /^(\d+)-([a-z0-9-]+)\.mdx$/;

/** Files are named `<order>-<slug>.mdx`. Unknown names and bad frontmatter fail the build. */
export function listChapters(guidesDir: string, topic: string): Chapter[] {
  const dir = join(guidesDir, topic);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map((file) => {
      const match = FILE.exec(file);
      if (!match) throw new Error(`Unexpected guide file name: ${topic}/${file}`);
      const [, order = '', slug = ''] = match;
      const { data, content } = matter(readFileSync(join(dir, file), 'utf8'));
      const parsed = frontmatterSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error(`Bad frontmatter in ${topic}/${file}:\n${z.prettifyError(parsed.error)}`);
      }
      return {
        ...parsed.data,
        topic,
        slug,
        order: Number(order),
        file: `${topic}/${file}`,
        href: `/learn/${topic}/${slug}`,
        body: content,
      };
    })
    .sort((a, b) => a.order - b.order);
}

/** Every written chapter in study order. */
export function allChapters(guidesDir: string): Chapter[] {
  for (const folder of readdirSync(guidesDir)) {
    if (!findTopic(folder)) throw new Error(`guides/${folder} does not match a curriculum topic`);
  }
  return topics.flatMap((t) => listChapters(guidesDir, t.slug));
}
