// Rebuilds problems/ from a clone of github.com/neetcode-gh/leetcode (MIT):
//   node packages/content/scripts/import-problems.mjs path/to/clone
// List membership comes from problems/lists.json, which is kept by hand.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const clone = process.argv[2];
if (!clone) throw new Error('Pass the path to a clone of neetcode-gh/leetcode');
const out = join(import.meta.dirname, '../problems');

const site = readJson(join(clone, '.problemSiteData.json'));
const lists = readJson(join(out, 'lists.json'));
const inList = (list, article) => lists[list].includes(article);
const listed = new Map(lists.neetcode250.map((p) => [p.title.toLowerCase(), p]));

// LeetCode numbers come from file names such as `python/0217-contains-duplicate.py`.
const numbers = new Map();
for (const folder of ['python', 'java', 'cpp', 'javascript', 'typescript']) {
  for (const file of readdirSync(join(clone, folder))) {
    const [, number, slug] = /^(\d+)-(.+)\.\w+$/.exec(file) ?? [];
    if (slug) numbers.set(slug, Number(number));
  }
}

// The site's 30 "JavaScript" entries are language exercises without write-ups, so they are left out.
const fromSite = site
  .filter((p) => p.pattern !== 'JavaScript')
  .map((p) => {
    const slug = p.link.replaceAll('/', '');
    const entry = listed.get(p.problem.toLowerCase());
    return {
      slug,
      title: p.problem,
      difficulty: p.difficulty,
      pattern: entry?.pattern ?? p.pattern,
      article: entry?.article ?? slug,
      video: p.video || undefined,
      premium: p.premium || undefined,
      number: Number.parseInt(p.code, 10) || undefined,
    };
  });
const known = new Set(fromSite.map((p) => p.title.toLowerCase()));
const fromListOnly = lists.neetcode250
  .filter((p) => !known.has(p.title.toLowerCase()))
  .map((p) => ({ ...p, slug: p.article }));

rmSync(join(out, 'articles'), { recursive: true, force: true });
mkdirSync(join(out, 'articles'));
const hints = {};
const withoutArticle = [];
const problems = [...fromSite, ...fromListOnly].map(({ article, ...p }) => {
  const number = p.number ?? numbers.get(p.slug);
  const body = readArticle(article) ?? onlyCode(p.slug, number);
  if (body) writeFileSync(join(out, 'articles', `${p.slug}.md`), body);
  else withoutArticle.push(p.slug);
  const found = readHints(article);
  if (found) hints[p.slug] = found;
  return {
    slug: p.slug,
    number,
    title: p.title,
    difficulty: p.difficulty,
    pattern: p.pattern,
    lists: [
      ...(inList('blind75', article) ? ['blind75'] : []),
      ...(inList('neetcode150', article) ? ['neetcode150'] : []),
      ...(listed.has(p.title.toLowerCase()) ? ['neetcode250'] : []),
    ],
    video: p.video,
    premium: p.premium,
  };
});

// List order first, so the bank reads in NeetCode's study order.
const order = new Map(lists.neetcode250.map((p, i) => [p.title.toLowerCase(), i]));
const place = (p) => order.get(p.title.toLowerCase()) ?? Number.POSITIVE_INFINITY;
problems.sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));

writeJson('problems.json', problems);
writeJson('hints.json', hints);
console.log(`${problems.length} problems, ${Object.keys(hints).length} with hints`);
console.log('No write-up:', withoutArticle.join(', ') || 'none');

/** Keeps Python, TypeScript and Java, and drops images, which are hosted by NeetCode. */
function readArticle(name) {
  const path = join(clone, 'articles', `${name}.md`);
  if (!existsSync(path)) return undefined;
  const kept = readFileSync(path, 'utf8')
    .replaceAll('\r\n', '\n')
    .replace(/^[ \t]*```(\w+)[^\n]*\n[\s\S]*?^[ \t]*```[ \t]*$/gm, (block, language) =>
      ['python', 'typescript', 'java', 'text'].includes(language) ? block : '',
    )
    .replace(/^!\[.*$/gm, '')
    .replace(/^\s*<br\s*\/?>\s*$/gm, '')
    .replace(/^---$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
  return `${kept.trim()}\n`;
}

/** For the few problems without a write-up, the repo still has bare solutions. */
function onlyCode(slug, number) {
  const file = `${String(number).padStart(4, '0')}-${slug}`;
  const blocks = [
    ['python', 'py'],
    ['typescript', 'ts'],
    ['java', 'java'],
  ].flatMap(([language, extension]) => {
    const path = join(clone, language, `${file}.${extension}`);
    if (!existsSync(path)) return [];
    return `\`\`\`${language}\n${readFileSync(path, 'utf8').replaceAll('\r\n', '\n').trim()}\n\`\`\``;
  });
  if (blocks.length === 0) return undefined;
  return `## 1. Solution\n\n::tabs-start\n\n${blocks.join('\n\n')}\n\n::tabs-end\n`;
}

function readHints(name) {
  const path = join(clone, 'hints', `${name}.md`);
  if (!existsSync(path)) return undefined;
  const parts = [
    ...readFileSync(path, 'utf8').matchAll(/<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g),
  ].map(([, title, text]) => ({ title: title.trim(), text: plain(text) }));
  return {
    complexity: parts.find((p) => p.title.startsWith('Recommended'))?.text,
    hints: parts.filter((p) => /^Hint/.test(p.title)).map((p) => p.text),
  };
}

function plain(html) {
  return html
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(name, value) {
  writeFileSync(join(out, name), `${JSON.stringify(value, null, 2)}\n`);
}
