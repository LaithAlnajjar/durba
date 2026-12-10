const MARKER = /\s*(?:#|\/\/) @([\w-]+(?:, ?[\w-]+)*)\s*$/;

export interface MarkedCode {
  code: string;
  /** Line numbers, from 0, for each marker name. */
  lines: Record<string, number[]>;
}

/** Removes the line markers from a code sample and remembers where they were. */
export function readMarkers(source: string): MarkedCode {
  const lines: Record<string, number[]> = {};
  const code = source
    .trim()
    .split('\n')
    .map((line, number) => {
      const names = MARKER.exec(line)?.[1]?.split(/, ?/) ?? [];
      for (const name of names) {
        lines[name] = [...(lines[name] ?? []), number];
      }
      return line.replace(MARKER, '');
    })
    .join('\n');
  return { code, lines };
}

export function activeLines(lines: MarkedCode['lines'], at: string | string[]): number[] {
  return [at].flat().flatMap((name) => lines[name] ?? []);
}
