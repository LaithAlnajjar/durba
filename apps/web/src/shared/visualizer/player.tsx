'use client';

import {
  activeLines,
  type Input,
  inputToText,
  type Step,
  type Tone,
  textToInput,
  trace,
} from '@lt/viz';
import { Maximize2, Minimize2, SlidersHorizontal } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, type ReactNode, useEffect, useState } from 'react';
import { LanguageSwitch } from '../language-switch';
import { Views } from './widgets';

export interface PlayerCode {
  lines: ReactNode[];
  /** Line numbers for each marker that steps can point at. */
  markers: Record<string, number[]>;
}

const SPEEDS = [1, 2, 0.5];
const STEP_MS = 1800;

export function VisualizerPlayer({
  algo,
  title,
  legend,
  initialInput,
  initialSteps,
  code,
}: {
  algo: string;
  title: string;
  legend: Partial<Record<Tone, string>>;
  initialInput: Input;
  initialSteps: Step[];
  code: Record<'python' | 'typescript', PlayerCode>;
}) {
  const [steps, setSteps] = useState(initialSteps);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  const last = steps.length - 1;
  const step = steps[at];

  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setAt(at + 1), STEP_MS / speed);
    return () => clearTimeout(timer);
  }, [playing, at, last, speed]);

  useEffect(() => {
    if (!expanded) return;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [expanded]);

  function go(to: number) {
    setPlaying(false);
    setAt(Math.max(0, Math.min(last, to)));
  }

  function togglePlay() {
    if (!playing && at >= last) setAt(0);
    setPlaying(!playing);
  }

  function onKeyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'ArrowRight') go(at + 1);
    else if (event.key === 'ArrowLeft') go(at - 1);
    else if (event.key === ' ' && target.tagName !== 'BUTTON') togglePlay();
    else if (event.key === 'Escape' && expanded) setExpanded(false);
    else return;
    // Arrow keys also move between chapters; here they only move between steps.
    event.preventDefault();
    event.stopPropagation();
  }

  if (!step) return null;

  return (
    <div className="viz-block">
      <section
        className="viz"
        data-expanded={expanded || undefined}
        aria-label={`Step through: ${title}`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys and space work from here
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <header className="viz-head">
          <p className="viz-title">{title}</p>
          <button
            type="button"
            className="icon-button"
            aria-expanded={editing}
            aria-label="Change the input"
            title="Change the input"
            onClick={() => setEditing(!editing)}
          >
            <SlidersHorizontal size={18} aria-hidden />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={expanded ? 'Leave full screen' : 'Full screen'}
            title={expanded ? 'Leave full screen' : 'Full screen'}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <Minimize2 size={18} aria-hidden /> : <Maximize2 size={18} aria-hidden />}
          </button>
        </header>

        {editing && (
          <InputForm
            algo={algo}
            input={initialInput}
            onRun={(next) => {
              setSteps(next);
              setAt(0);
              setPlaying(false);
            }}
          />
        )}

        {/* Every sentence is laid out, so the box is as tall as the longest and nothing jumps. */}
        <div className="viz-say">
          {steps.map((s, i) => (
            <p
              // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
              key={i}
              aria-hidden={i !== at}
              data-current={i === at || undefined}
            >
              {s.say}
            </p>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {step.say}
        </p>

        <div className="viz-stage">
          <Views steps={steps} at={at} />
        </div>

        <div className="viz-below">
          <div className="viz-controls">
            <div className="viz-ticks">
              {steps.map((s, i) => (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
                  key={i}
                  type="button"
                  tabIndex={-1}
                  aria-label={`Go to step ${i + 1}: ${s.say}`}
                  aria-current={i === at ? 'step' : undefined}
                  data-passed={i <= at || undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
            <div className="viz-buttons">
              <button type="button" onClick={() => go(at - 1)} disabled={at === 0}>
                Back
              </button>
              <button type="button" className="viz-play" onClick={togglePlay}>
                {playing ? 'Pause' : at >= last ? 'Replay' : 'Play'}
              </button>
              <button type="button" onClick={() => go(at + 1)} disabled={at === last}>
                Next
              </button>
              <button
                type="button"
                className="viz-speed"
                aria-label={`Speed: ${speed} times. Change speed`}
                onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1)}
              >
                {speed}×
              </button>
              <span className="viz-count">
                {at + 1} of {steps.length}
              </span>
            </div>
            <Legend legend={legend} />
          </div>
          <div>
            <LanguageSwitch />
            {(['python', 'typescript'] as const).map((language) => (
              <Code key={language} language={language} code={code[language]} at={step.at} />
            ))}
          </div>
        </div>
      </section>
      <DryRun steps={steps} />
    </div>
  );
}

/** Both languages are in the page and CSS shows the chosen one, like the code in guides. */
function Code({
  language,
  code,
  at,
}: {
  language: string;
  code: PlayerCode;
  at: string | string[];
}) {
  const active = activeLines(code.markers, at);
  return (
    <pre className="viz-code shiki" data-language={language}>
      {code.lines.map((line, i) => (
        <code
          // biome-ignore lint/suspicious/noArrayIndexKey: lines never move
          key={i}
          data-active={active.includes(i) || undefined}
        >
          {line}
          {'\n'}
        </code>
      ))}
    </pre>
  );
}

function DryRun({ steps }: { steps: Step[] }) {
  const rows = steps.flatMap((step) => (step.row ? [step.row] : []));
  const columns = Object.keys(rows[0] ?? {});
  if (columns.length === 0) return null;
  return (
    <details className="dry-run">
      <summary>The same run as a table</summary>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: rows never move
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c}>{row[c]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Legend({ legend }: { legend: Partial<Record<Tone, string>> }) {
  const entries = Object.entries(legend);
  if (entries.length === 0) return null;
  return (
    <ul className="viz-legend" aria-label="What the colours mean">
      {entries.map(([tone, meaning]) => (
        <li key={tone}>
          <span data-tone={tone} aria-hidden />
          {meaning}
        </li>
      ))}
    </ul>
  );
}

function InputForm({
  algo,
  input,
  onRun,
}: {
  algo: string;
  input: Input;
  onRun: (steps: Step[]) => void;
}) {
  const [text, setText] = useState(() => inputToText(input));
  const [problem, setProblem] = useState<string>();

  async function run(event: FormEvent) {
    event.preventDefault();
    // Loaded on demand: most readers never change the input.
    const { algorithms } = await import('@lt/viz/algorithms');
    const algorithm = algorithms[algo];
    if (!algorithm) return;
    const read = textToInput(algorithm, text);
    if ('problem' in read) {
      setProblem(read.problem);
      return;
    }
    try {
      onRun(trace(algorithm, read.input).steps);
      setProblem(undefined);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'That input did not work.');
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
      {problem && <p role="alert">{problem}</p>}
    </form>
  );
}
