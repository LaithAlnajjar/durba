import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import { durbaList } from '../problems/durba';
import type { ListId } from './lists';
import { ownListsOf } from './own-list';

const problemSchema = z.object({
  slug: z.string(),
  number: z.number().optional(),
  title: z.string(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  pattern: z.string(),
  lists: z.array(z.enum(['blind75', 'neetcode150', 'neetcode250', 'coreSkills'])),
  /** YouTube video id. */
  video: z.string().optional(),
  /** Only open to LeetCode Premium members. */
  premium: z.boolean().optional(),
});
export interface Problem extends Omit<z.infer<typeof problemSchema>, 'lists'> {
  lists: ListId[];
}

const ownProblemSchema = problemSchema.omit({ slug: true, lists: true, video: true }).extend({
  /** The task in our own words. Never copied from LeetCode. */
  summary: z.string(),
  example: z.object({ input: z.string(), output: z.string(), why: z.string().optional() }),
  complexity: z.string(),
  hints: z.array(z.string()).min(2),
});

/** A problem the import doesn't have. We wrote everything about it ourselves. */
export interface OwnProblem extends z.infer<typeof ownProblemSchema> {
  slug: string;
  /** The write-up, with hidden checks after its code. */
  body: string;
}

const coreSkillSchema = z.object({
  slug: z.string(),
  title: z.string(),
  difficulty: problemSchema.shape.difficulty,
  group: z.string(),
});

const hintsSchema = z.record(
  z.string(),
  z.object({ complexity: z.string().optional(), hints: z.array(z.string()) }),
);

export interface Hints {
  complexity?: string;
  hints: string[];
}

export function loadProblems(dir: string): Problem[] {
  const imported = z.array(problemSchema).parse(readJson(dir, 'problems.json'));
  const core = z
    .object({ coreSkills: z.array(coreSkillSchema) })
    .parse(readJson(dir, 'lists.json'))
    .coreSkills.map(
      ({ group, ...p }): Problem => ({ ...p, pattern: `Core: ${group}`, lists: ['coreSkills'] }),
    );
  const own = loadOwnProblems(dir).map(
    ({ slug, number, title, difficulty, pattern, premium }): Problem => ({
      ...{ slug, number, title, difficulty, pattern, premium },
      lists: [],
    }),
  );
  const inOwnList = new Map(durbaList.map((entry) => [entry.slug, entry]));
  return [...imported, ...own, ...core].map((p) => ({
    ...p,
    lists: [...ownListsOf(inOwnList.get(p.slug)), ...p.lists],
  }));
}

/** One file per problem in problems/own, in the same shape as the imported write-ups. */
export function loadOwnProblems(dir: string): OwnProblem[] {
  return readdirSync(join(dir, 'own'))
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const { data, content } = matter.read(join(dir, 'own', file));
      const problem = ownProblemSchema.safeParse(data);
      if (!problem.success) throw new Error(`${file}: ${z.prettifyError(problem.error)}`);
      return { slug: file.replace(/\.md$/, ''), ...problem.data, body: content };
    });
}

export function loadHints(dir: string): Record<string, Hints> {
  return hintsSchema.parse(readJson(dir, 'hints.json'));
}

/** The imported write-up. Core skills have none, because the guides teach them instead. */
export function loadArticle(dir: string, slug: string): Article | undefined {
  const path = join(dir, 'articles', `${slug}.md`);
  return existsSync(path) ? parseArticle(readFileSync(path, 'utf8')) : undefined;
}

export type SolutionLanguage = 'python' | 'typescript' | 'java';

export interface Approach {
  title: string;
  intuition: string;
  algorithm: string;
  code: { language: SolutionLanguage; code: string }[];
  complexity: string;
}

/** All text is Markdown. */
export interface Article {
  prerequisites: string;
  approaches: Approach[];
  pitfalls: string;
}

/** Splits a write-up into its parts. They all follow the same headings. */
export function parseArticle(source: string): Article {
  const article: Article = { prerequisites: '', approaches: [], pitfalls: '' };
  for (const { title, body } of splitAt(source, '##')) {
    if (title === 'Prerequisites') article.prerequisites = body;
    else if (title === 'Common Pitfalls') article.pitfalls = body;
    else if (/^\d+\./.test(title)) {
      const [, code = ''] = /::tabs-start([\s\S]*?)::tabs-end/.exec(body) ?? [];
      const parts = splitAt(body.replace(/::tabs-start[\s\S]*?::tabs-end/, ''), '###');
      const part = (name: string) => parts.find((p) => p.title.includes(name))?.body ?? '';
      article.approaches.push({
        title: title.replace(/^\d+\.\s*/, ''),
        intuition: part('Intuition'),
        algorithm: part('Algorithm'),
        complexity: part('Complexity'),
        code: [...code.matchAll(/^```(python|typescript|java)\n([\s\S]*?)^```/gm)].map(
          ([, language, text = '']) => ({
            language: language as SolutionLanguage,
            code: text.trimEnd(),
          }),
        ),
      });
    }
  }
  return article;
}

/** Splits at headings of one level, ignoring lines inside code blocks. */
function splitAt(source: string, level: string): { title: string; body: string }[] {
  const parts: { title: string; lines: string[] }[] = [];
  let fenced = false;
  for (const line of source.split('\n')) {
    if (line.trimStart().startsWith('```')) fenced = !fenced;
    if (!fenced && line.startsWith(`${level} `)) {
      parts.push({ title: line.slice(level.length + 1).trim(), lines: [] });
    } else {
      parts.at(-1)?.lines.push(line);
    }
  }
  return parts.map(({ title, lines }) => ({ title, body: lines.join('\n').trim() }));
}

function readJson(dir: string, name: string): unknown {
  return JSON.parse(readFileSync(join(dir, name), 'utf8'));
}
