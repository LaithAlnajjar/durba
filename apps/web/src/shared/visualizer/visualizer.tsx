import { type Input, readMarkers, trace } from '@lt/viz';
import { algorithms } from '@lt/viz/algorithms';
import type { ReactNode } from 'react';
import { codeToTokens } from 'shiki';
import { codeThemes } from '../code-theme';
import { type PlayerCode, VisualizerPlayer } from './player';

/**
 * One algorithm, step by step, followed by the same run as a table. The steps are worked out at
 * build time; the browser only loads the algorithms if you change the input.
 */
export async function Visualizer({ algo, input }: { algo: string; input?: Input }) {
  const algorithm = algorithms[algo];
  if (!algorithm) throw new Error(`Unknown visualizer: ${algo}`);
  const start = { ...algorithm.input, ...input };
  const { steps } = trace(algorithm, start);

  return (
    <VisualizerPlayer
      algo={algo}
      title={algorithm.title}
      legend={algorithm.legend ?? {}}
      initialInput={start}
      initialSteps={steps}
      code={{
        python: await highlight(algorithm.python, 'python'),
        typescript: await highlight(algorithm.typescript, 'typescript'),
      }}
    />
  );
}

async function highlight(source: string, lang: 'python' | 'typescript'): Promise<PlayerCode> {
  const { code, lines } = readMarkers(source);
  const { tokens } = await codeToTokens(code, { lang, themes: codeThemes, defaultColor: false });
  return {
    markers: lines,
    lines: tokens.map(
      (line): ReactNode =>
        line.map((token) => (
          <span key={token.offset} style={token.htmlStyle}>
            {token.content}
          </span>
        )),
    ),
  };
}
