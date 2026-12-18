'use client';

import { type Input, inputToText, type Step, textToInput, trace } from '@lt/viz';
import { type FormEvent, useState } from 'react';

export function InputForm({
  algo,
  input,
  onRun,
}: {
  algo: string;
  input: Input;
  onRun: (steps: Step[]) => void;
}) {
  const [text, setText] = useState(() => inputToText(input));
  const [error, setError] = useState<string>();

  async function run(event: FormEvent) {
    event.preventDefault();
    // Loaded on demand: most readers never change the input.
    const { algorithms } = await import('@lt/viz/algorithms');
    const algorithm = algorithms[algo];
    if (!algorithm) return;
    const read = textToInput(algorithm, text);
    if ('problem' in read) {
      setError(read.problem);
      return;
    }
    try {
      onRun(trace(algorithm, read.input).steps);
      setError(undefined);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'That input did not work.');
    }
  }

  return (
    <form className="viz-input" onSubmit={run}>
      {Object.entries(text).map(([name, value]) => (
        <label key={name}>
          {name}
          <input
            value={value}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => setText({ ...text, [name]: event.target.value })}
          />
        </label>
      ))}
      <button type="submit">Run it</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
