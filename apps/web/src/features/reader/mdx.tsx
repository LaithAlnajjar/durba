import { evaluate } from '@mdx-js/mdx';
import rehypeShiki from '@shikijs/rehype';
import * as runtime from 'react/jsx-runtime';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { codeThemes } from '@/shared/code-theme';
import { Visualizer } from '@/shared/visualizer/visualizer';
import { Callout, SelfTest, Table, Takeaways } from './blocks';
import { CodeBlock } from './code-block';
import { CodePair } from './code-pair';
import { hideChecks } from './hide-checks';
import { SectionHeading } from './section-heading';

const components = {
  Callout,
  CodePair,
  SelfTest,
  Takeaways,
  Visualizer,
  h2: SectionHeading,
  pre: CodeBlock,
  table: Table,
};

/** Compiles a chapter on the server at build time. Guides are trusted files from this repo. */
export async function ChapterBody({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMath, hideChecks],
    rehypePlugins: [
      rehypeSlug,
      rehypeKatex,
      [
        rehypeShiki,
        {
          themes: codeThemes,
          defaultColor: false,
          addLanguageClass: true,
          langs: ['python', 'typescript', 'java', 'text', 'bash', 'sql'],
        },
      ],
    ],
  });
  return <Content components={components} />;
}
