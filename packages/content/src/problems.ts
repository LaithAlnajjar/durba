import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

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
export type Problem = z.infer<typeof problemSchema>;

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
  return [...imported, ...core];
}

export function loadHints(dir: string): Record<string, Hints> {
  return hintsSchema.parse(readJson(dir, 'hints.json'));
}

/** The imported write-up, or undefined for core skills, which the guides teach instead. */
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
