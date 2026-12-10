import { type Arrow, type ListView, layoutList } from '@lt/viz';
import type { CSSProperties } from 'react';

/** Drawing units. The whole picture scales with the room there is. */
const STEP = 64;
const HALF_WIDTH = 18;
const HALF_HEIGHT = 16;
/** Room above the nodes, for arrows that jump. */
const ABOVE = 30;
const NAME = 18;

/** Houses joined by one-way lanes, seen from above. `names` is the most pointers ever at one node. */
export function LinkedList({ view, names }: { view: ListView; names: number }) {
  const { label, nodes, pointers = [], twoWay = false } = view;
  const { places, columns, lines, arrows } = layoutList(nodes);
  const lineHeight = ABOVE + 2 * HALF_HEIGHT + names * NAME + 8;
  const width = columns * STEP;
  const centre = (id: string) => {
    const { x, y } = places.get(id) ?? { x: 0, y: 0 };
    return { x: (x + 0.5) * STEP, y: y * lineHeight + ABOVE + HALF_HEIGHT };
  };

  return (
    <figure className="viz-panel viz-map-view">
      {label && <figcaption>{label}</figcaption>}
      <svg
        className="viz-ground viz-list"
        viewBox={`0 0 ${width} ${Math.max(1, lines) * lineHeight}`}
        style={{ '--columns': columns } as CSSProperties}
        role="img"
        aria-label={describe(view)}
      >
        {arrows.map((arrow) => (
          <path
            key={arrow.from}
            d={arrowPath(arrow, centre, twoWay)}
            className="viz-arrow"
            data-tone={arrow.tone}
          />
        ))}
        {nodes.map((node) => {
          const { x, y } = centre(node.id);
          const here = pointers.filter((p) => p.at === node.id);
          return (
            <g key={node.id} data-tone={node.tone}>
              <rect
                x={x - HALF_WIDTH}
                y={y - HALF_HEIGHT}
                width={2 * HALF_WIDTH}
                height={2 * HALF_HEIGHT}
                rx={4}
              />
              <text x={x} y={y} data-long={String(node.value).length > 3 || undefined}>
                {node.value ?? '–'}
              </text>
              {here.map((p, i) => (
                <text
                  key={p.name}
                  className="viz-list-pointer"
                  x={x}
                  y={y + HALF_HEIGHT + 12 + i * NAME}
                >
                  {p.name}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

type Point = { x: number; y: number };

function arrowPath(arrow: Arrow, centre: (id: string) => Point, twoWay: boolean): string {
  const from = centre(arrow.from);
  if (arrow.to === null) {
    const side = arrow.shape === 'end-left' ? -1 : 1;
    const start = from.x + side * HALF_WIDTH;
    const end = start + side * 9;
    return `M${start} ${from.y}H${end}M${end} ${from.y - 8}v16`;
  }
  const to = centre(arrow.to);
  if (arrow.shape === 'over') {
    const start = { x: from.x, y: from.y - HALF_HEIGHT };
    const end = { x: to.x, y: to.y - HALF_HEIGHT - 2 };
    const top = start.y - 26;
    const inset = Math.sign(to.x - from.x) * 14;
    return `M${start.x} ${start.y}C${start.x + inset} ${top} ${end.x - inset} ${top} ${end.x} ${end.y}${head(end, { x: end.x - inset, y: top })}`;
  }
  const start = edge(from, to, 0);
  const end = edge(to, from, 2);
  return `M${start.x} ${start.y}L${end.x} ${end.y}${head(end, start)}${twoWay ? head(start, end) : ''}`;
}

/** Where the line from one node's centre towards another leaves its box. */
function edge(from: Point, towards: Point, gap: number): Point {
  const dx = towards.x - from.x;
  const dy = towards.y - from.y;
  const scale = Math.min(
    (HALF_WIDTH + gap) / Math.max(1, Math.abs(dx)),
    (HALF_HEIGHT + gap) / Math.max(1, Math.abs(dy)),
  );
  return { x: from.x + dx * scale, y: from.y + dy * scale };
}

/** Two short strokes that end at the tip. */
function head(tip: Point, from: Point): string {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const stroke = (turn: number) => {
    const x = tip.x - 8 * Math.cos(angle + turn);
    const y = tip.y - 8 * Math.sin(angle + turn);
    return `M${x} ${y}L${tip.x} ${tip.y}`;
  };
  return stroke(0.6) + stroke(-0.6);
}

function describe({ nodes, pointers = [] }: ListView): string {
  const value = new Map(nodes.map((n) => [n.id, n.value]));
  const links = nodes.map((n) => {
    if (n.next === undefined) return `${n.value}`;
    return `${n.value} points to ${n.next === null ? 'nothing' : value.get(n.next)}`;
  });
  const names = pointers.map(
    (p) => `${p.name} is at ${p.at === null ? 'nothing' : value.get(p.at)}`,
  );
  return [...links, ...names].join(', ');
}
