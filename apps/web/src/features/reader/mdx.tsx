import { glossary } from '@lt/content';
import { CodeBlock } from '@/shared/code-block';
import { CodePair } from '@/shared/code-pair';
import { CompiledText } from '@/shared/compile-mdx';
import { Outline } from '@/shared/design/outline';
import { Rubric } from '@/shared/design/rubric';
import { Diagram } from '@/shared/diagram/diagram';
import { Table } from '@/shared/table';
import { Visualizer } from '@/shared/visualizer/visualizer';
import { Callout, Takeaways } from './blocks';
import { markTerms } from './mark-terms';
import { SectionHeading } from './section-heading';
import { SelfTest } from './self-test';
import { Term } from './term';

/** Everything a guide can use, apart from its headings. */
const components = {
  Callout,
  CodePair,
  Diagram,
  Outline,
  Rubric,
  SelfTest,
  Takeaways,
  Visualizer,
  pre: CodeBlock,
  table: Table,
};

/** A chapter: its headings light up as you read, and words from other chapters are explained. */
export function ChapterBody({ source, href }: { source: string; href: string }) {
  return (
    <CompiledText
      source={source}
      format="mdx"
      components={{ ...components, Term, h2: SectionHeading }}
      remarkPlugins={[markTerms(glossary.filter((t) => t.href !== href))]}
    />
  );
}

/** Text without lights: cheat sheets and worked designs. */
export function PlainBody({ source }: { source: string }) {
  return <CompiledText source={source} format="mdx" components={components} />;
}
