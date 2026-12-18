import { type EvaluateOptions, evaluate } from '@mdx-js/mdx';
import rehypeShiki from '@shikijs/rehype';
import type { MDXComponents } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { codeThemes } from './code-theme';
import { hideChecks } from './hide-checks';

type PluggableList = NonNullable<EvaluateOptions['remarkPlugins']>;

interface HastNode {
  type?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/** Display math blocks can scroll horizontally on narrow screens, so make them keyboard-focusable. */
function focusableKatex() {
  const visit = (node: HastNode) => {
    const classes = node.properties?.className;
    if (Array.isArray(classes) && classes.includes('katex-display') && node.properties) {
      node.properties.tabIndex = 0;
    }
    if (node.children) for (const child of node.children) visit(child);
  };
  return (tree: HastNode) => visit(tree);
}

/**
 * Compiles text to React on the server at build time. Guides are `mdx`. Imported write-ups are `md`,
 * where `<` and `{` are only text.
 */
export async function CompiledText({
  source,
  format,
  components,
  remarkPlugins = [],
}: {
  source: string;
  format: 'mdx' | 'md';
  components: MDXComponents;
  /** Extra steps for one kind of page. */
  remarkPlugins?: PluggableList;
}) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    format,
    remarkPlugins: [remarkGfm, remarkMath, hideChecks, ...remarkPlugins],
    rehypePlugins: [
      ...(format === 'mdx' ? [rehypeSlug] : []),
      rehypeKatex,
      focusableKatex,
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
