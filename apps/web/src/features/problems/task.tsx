import { getNotes, getProblems } from './bank';
import { Markdown } from './markdown';

/** What to solve, with an example, or where to read it when we haven't described it ourselves. */
export function Task({ slug }: { slug: string }) {
  const { summary, example } = getNotes(slug);
  if (!summary || !example) {
    const isCoreSkill = getProblems()
      .find((p) => p.slug === slug)
      ?.lists.includes('coreSkills');
    return (
      <div className="prose mt-8">
        <p>
          {isCoreSkill
            ? 'Build this from memory. The guide that teaches it has not been written yet.'
            : 'Read the task on LeetCode, then come back for hints and solutions.'}
        </p>
      </div>
    );
  }
  return (
    <div className="prose mt-8">
      <Markdown source={summary} />
      <dl className="example">
        <dt>Input</dt>
        <dd>
          <code>{example.input}</code>
        </dd>
        <dt>Output</dt>
        <dd>
          <code>{example.output}</code>
        </dd>
        {example.why && (
          <>
            <dt>Why</dt>
            <dd>{example.why}</dd>
          </>
        )}
      </dl>
    </div>
  );
}
