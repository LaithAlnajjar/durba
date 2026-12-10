import type { MessagesDiagram } from '@lt/content';
import { widthOf, wrap } from './text';

const COLUMN = 142;
const HEAD = 40;
const LINE = 19;
const LETTER = 7.2;

type Step = MessagesDiagram['steps'][number];

/** Who says what to whom. Time runs from top to bottom. */
export function MessagesDrawing({
  diagram: { label, actors, steps },
}: {
  diagram: MessagesDiagram;
}) {
  const x = (name: string) => actors.indexOf(name) * COLUMN;
  const textOf = (step: Step) =>
    'by' in step
      ? wrap(step.text, 17)
      : wrap(step.text, Math.floor((Math.abs(x(step.to) - x(step.from)) - 24) / LETTER));

  let y = HEAD;
  const rows = steps.map((step) => {
    const lines = textOf(step);
    const top = y + 14;
    y = top + lines.length * LINE + ('by' in step ? 12 : 14);
    return { step, lines, top, bottom: y };
  });
  const height = y + 16;

  return (
    <svg
      viewBox={`-70 -2 ${(actors.length - 1) * COLUMN + 140} ${height + 4}`}
      style={{ maxWidth: ((actors.length - 1) * COLUMN + 140) * 1.2 }}
      role="img"
      aria-label={label}
    >
      {actors.map((name) => (
        <g key={name} className="diagram-part" transform={`translate(${x(name)} 0)`}>
          <line className="diagram-lifeline" x1={0} x2={0} y1={HEAD} y2={height} />
          <rect x={-60} width={120} height={HEAD} rx={4} />
          <text y={HEAD / 2}>{name}</text>
        </g>
      ))}
      {rows.map(({ step, lines, top, bottom }, i) =>
        'by' in step ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
          <g key={i} className="diagram-event">
            <rect
              x={x(step.by) - Math.max(...lines.map((l) => widthOf(l, LETTER))) / 2 - 8}
              y={top - 4}
              width={Math.max(...lines.map((l) => widthOf(l, LETTER))) + 16}
              height={lines.length * LINE + 8}
              rx={3}
            />
            <Lines x={x(step.by)} top={top} lines={lines} />
          </g>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
          <Message key={i} step={step} from={x(step.from)} to={x(step.to)} y={bottom - 8}>
            <Lines x={(x(step.from) + x(step.to)) / 2} top={top} lines={lines} ground />
          </Message>
        ),
      )}
    </svg>
  );
}

function Message({
  step,
  from,
  to,
  y,
  children,
}: {
  step: { answer?: boolean; lost?: boolean };
  from: number;
  to: number;
  y: number;
  children: React.ReactNode;
}) {
  const way = Math.sign(to - from);
  const end = step.lost ? from + (to - from) * 0.62 : to - way * 8;
  return (
    <g data-later={step.answer || undefined} data-lost={step.lost || undefined}>
      <line x1={from} y1={y} x2={end} y2={y} />
      {step.lost ? (
        <path
          className="diagram-lost"
          d={`M ${end - 7} ${y - 7} l 14 14 M ${end + 7} ${y - 7} l -14 14`}
        />
      ) : (
        <path
          d="M 7 0 L -5 -6 L -5 6 Z"
          transform={`translate(${end} ${y}) rotate(${way < 0 ? 180 : 0})`}
        />
      )}
      {children}
    </g>
  );
}

/** With `ground`, the text covers a lifeline that runs behind it. */
function Lines({
  x,
  top,
  lines,
  ground,
}: {
  x: number;
  top: number;
  lines: string[];
  ground?: boolean;
}) {
  return lines.map((line, i) => (
    <g key={line} transform={`translate(${x} ${top + i * LINE + LINE / 2})`}>
      {ground && (
        <rect
          className="diagram-ground"
          x={-widthOf(line, LETTER) / 2}
          y={-LINE / 2}
          width={widthOf(line, LETTER)}
          height={LINE}
        />
      )}
      <text className="diagram-note">{line}</text>
    </g>
  ));
}
