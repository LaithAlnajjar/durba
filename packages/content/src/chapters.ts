import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import { findTopic, topics } from './curriculum';

const statusSchema = z.enum(['draft', 'ready']);

const chapterSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  minutes: z.number().int().positive(),
  status: statusSchema,
  /** Credits for adapted or referenced material. */
  sources: z
    .array(z.object({ title: z.string(), url: z.url(), licence: z.string().optional() }))
    .default([]),
});

export interface ChapterMeta extends z.infer<typeof chapterSchema> {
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

const cheatSheetSchema = z.object({
  status: statusSchema,
  /** How to recognise each pattern. Cells may use inline Markdown. */
  patterns: z
    .array(
      z.object({
        clue: z.string(),
        approach: z.string(),
        /** What stays true while the algorithm runs. */
        invariant: z.string(),
        mistake: z.string(),
      }),
    )
    .min(1),
});

export interface CheatSheet extends z.infer<typeof cheatSheetSchema> {
  topic: string;
  file: string;
  href: string;
  body: string;
}

export type Pattern = CheatSheet['patterns'][number];

const CHEAT_SHEET = 'cheat-sheet.mdx';
const FILE = /^(\d+)-([a-z0-9-]+)\.mdx$/;

/** Files are named `<order>-<slug>.mdx`. Unknown names and bad frontmatter fail the build. */
export function listChapters(guidesDir: string, topic: string): Chapter[] {
  const dir = join(guidesDir, topic);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file !== CHEAT_SHEET)
    .map((file) => {
      const match = FILE.exec(file);
      if (!match) throw new Error(`Unexpected guide file name: ${topic}/${file}`);
      const [, order = '', slug = ''] = match;
      const { data, body } = readGuide(guidesDir, `${topic}/${file}`, chapterSchema);
      return {
        ...data,
        topic,
        slug,
        order: Number(order),
        file: `${topic}/${file}`,
        href: `/learn/${topic}/${slug}`,
        body,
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

/** The one-page summary in `guides/<topic>/cheat-sheet.mdx`, once it is written. */
export function loadCheatSheet(guidesDir: string, topic: string): CheatSheet | undefined {
  const file = `${topic}/${CHEAT_SHEET}`;
  if (!existsSync(join(guidesDir, file))) return undefined;
  const { data, body } = readGuide(guidesDir, file, cheatSheetSchema);
  return { ...data, topic, file, href: `/learn/${topic}/cheat-sheet`, body };
}

/** Every written cheat sheet in study order. */
export function allCheatSheets(guidesDir: string): CheatSheet[] {
  return topics.flatMap((t) => loadCheatSheet(guidesDir, t.slug) ?? []);
}

function readGuide<T>(guidesDir: string, file: string, schema: z.ZodType<T>) {
  const { data, content } = matter(readFileSync(join(guidesDir, file), 'utf8'));
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Bad frontmatter in ${file}:\n${z.prettifyError(parsed.error)}`);
  }
  return { data: parsed.data, body: content };
}
