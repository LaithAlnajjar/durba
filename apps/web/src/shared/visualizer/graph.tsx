import type { GraphItem, GraphView } from '@lt/viz';

const COLUMN = 112;
const ROW = 92;
/** With costs there has to be room for a note and a cost below each other. */
const ROW_WITH_COSTS = 112;
const EDGE = 34;
const HALF = { width: 22, height: 18 };

/** A graph as a map of streets: nodes are places, edges the streets between them. */
export function GraphMap({ view: { label, nodes, edges, arrows } }: { view: GraphView }) {
  const row = edges.some((e) => e.label !== undefined) ? ROW_WITH_COSTS : ROW;
  const at = new Map(nodes.map((n) => [n.id, { x: n.x * COLUMN + EDGE, y: n.y * row + EDGE }]));
  const width = Math.max(0, ...nodes.map((n) => n.x)) * COLUMN + 2 * EDGE;
  const height = Math.max(0, ...nodes.map((n) => n.y)) * row + 2 * EDGE + 14;
  const pairs = new Set(edges.map((e) => `${e.from} ${e.to}`));

  return (
    <figure className="viz-panel viz-map-view">
      {label && <figcaption>{label}</figcaption>}
      <div className="viz-graph" style={{ maxWidth: width * 1.15 }}>
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label ?? 'Graph'}>
          {edges.map((edge) => {
            const from = at.get(edge.from);
            const to = at.get(edge.to);
            if (!from || !to) return null;
            const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
            const [ux, uy] = [(to.x - from.x) / length, (to.y - from.y) / length];
            // Two opposite arrows between the same nodes lie side by side.
            const aside = arrows && pairs.has(`${edge.to} ${edge.from}`) ? 9 : 0;
            const [ox, oy] = [-uy * aside, ux * aside];
            const gap = arrows ? reach(ux, uy) + 9 : 0;
            const end = { x: to.x - ux * gap + ox, y: to.y - uy * gap + oy };
            // A little below the middle, because notes stand under the upper node.
            const down = uy < 0 ? -11 * Math.abs(uy) : 11 * Math.abs(uy);
            const middle = {
              x: (from.x + to.x) / 2 + ux * down + ox,
              y: (from.y + to.y) / 2 + uy * down + oy,
            };
            return (
              <g key={`${edge.from} ${edge.to}`} data-tone={edge.tone}>
                <line x1={from.x + ox} y1={from.y + oy} x2={end.x} y2={end.y} />
                {arrows && (
                  <path
                    d="M 8 0 L -6 -8 L -6 8 Z"
                    transform={`translate(${end.x} ${end.y}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`}
                  />
                )}
                {edge.label !== undefined && (
                  <g transform={`translate(${middle.x} ${middle.y})`}>
                    <rect
                      className="viz-cost"
                      x={-textWidth(edge.label) / 2 - 4}
                      y={-11}
                      width={textWidth(edge.label) + 8}
                      height={22}
                      rx={4}
                    />
                    <text className="viz-cost-text">{edge.label}</text>
                  </g>
                )}
              </g>
            );
          })}
          {nodes.map((node) => (
            <Node key={node.id} node={node} {...(at.get(node.id) ?? { x: 0, y: 0 })} />
          ))}
        </svg>
      </div>
    </figure>
  );
}

function Node({ node, x, y }: { node: GraphItem; x: number; y: number }) {
  const value = String(node.value ?? '–');
  const half = Math.max(HALF.width, textWidth(value, 12) / 2 + 8);
  return (
    <g className="viz-place" data-tone={node.tone} transform={`translate(${x} ${y})`}>
      <rect
        x={-half}
        y={-HALF.height}
        width={half * 2}
        height={HALF.height * 2}
        rx={5}
        strokeWidth={2}
      />
      <text>{value}</text>
      {node.note !== undefined && (
        <g transform="translate(0 30)">
          <rect
            className="viz-cost"
            x={-textWidth(node.note) / 2 - 3}
            y={-10}
            width={textWidth(node.note) + 6}
            height={20}
            rx={3}
          />
          <text className="viz-cost-text">{node.note}</text>
        </g>
      )}
    </g>
  );
}

/** How far the border of a node is from its middle, in a given direction. */
const reach = (ux: number, uy: number) =>
  Math.min(HALF.width / Math.abs(ux || 1e-9), HALF.height / Math.abs(uy || 1e-9));

/** Close enough for the narrow display face, where letters hardly differ in width. */
const textWidth = (text: string | number | null, perLetter = 8) =>
  String(text ?? '–').length * perLetter;
