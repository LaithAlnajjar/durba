import { CodeBlock } from '@/shared/code-block';
import { CodePair } from '@/shared/code-pair';
import { CompiledText } from '@/shared/compile-mdx';
import { Outline } from '@/shared/design/outline';
import { Rubric } from '@/shared/design/rubric';
import { Diagram } from '@/shared/diagram/diagram';
import { Table } from '@/shared/table';
import { Visualizer } from '@/shared/visualizer/visualizer';
import { Callout, Takeaways } from './blocks';
import { SectionHeading } from './section-heading';
import { SelfTest } from './self-test';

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

/** A chapter: its headings light up as you read. */
export function ChapterBody({ source }: { source: string }) {
  return (
    <CompiledText source={source} format="mdx" components={{ ...components, h2: SectionHeading }} />
  );
}

/** Text without lights: cheat sheets and worked designs. */
export function PlainBody({ source }: { source: string }) {
  return <CompiledText source={source} format="mdx" components={components} />;
}
