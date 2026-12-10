import type { PartsDiagram } from '@lt/content';
import { widthOf } from './text';

const COLUMN = 142;
const ROW = 112;
const LINE = 21;
const CLASS_LINE = 8.1;

type Part = PartsDiagram['parts'][number];
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Boxes and arrows, seen from above like the other maps. */
export function PartsDrawing({ diagram: { label, parts, links } }: { diagram: PartsDiagram }) {
  const boxes = new Map(parts.map((p) => [p.id, boxOf(p)]));
  const all = [...boxes.values()];
  const left = Math.min(...all.map((b) => b.x - b.width / 2)) - 8;
  const top = Math.min(...all.map((b) => b.y - b.height / 2)) - 8;
  const width = Math.max(...all.map((b) => b.x + b.width / 2)) + 8 - left;
  const height = Math.max(...all.map((b) => b.y + b.height / 2)) + 8 - top;
  const pairs = new Set(links.map((l) => `${l.from} ${l.to}`));

  return (
    <svg
      viewBox={`${left} ${top} ${width} ${height}`}
      style={{ maxWidth: width * 1.15 }}
      role="img"
      aria-label={label}
    >
      {links.map((link) => {
        const from = boxes.get(link.from);
        const to = boxes.get(link.to);
        if (!from || !to) return null;
        const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
        const [ux, uy] = [(to.x - from.x) / length, (to.y - from.y) / length];
        // Two opposite arrows between the same parts lie side by side.
        const aside = pairs.has(`${link.to} ${link.from}`) ? 11 : 0;
        const [ox, oy] = [-uy * aside, ux * aside];
        const start = reach(from, ux, uy);
        const end = length - reach(to, ux, uy) - 8;
        const at = (d: number) => ({ x: from.x + ux * d + ox, y: from.y + uy * d + oy });
        const [a, b, middle] = [at(start), at(end), at((start + end) / 2)];
        return (
          <g key={`${link.from} ${link.to}`} data-later={link.later || undefined}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            <path
              d="M 7 0 L -5 -6 L -5 6 Z"
              transform={`translate(${b.x} ${b.y}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`}
            />
            {link.text && (
              <g transform={`translate(${middle.x} ${middle.y})`}>
                <rect
                  className="diagram-ground"
                  x={-widthOf(link.text, 7) / 2 - 4}
                  y={-11}
                  width={widthOf(link.text, 7) + 8}
                  height={22}
                />
                <text className="diagram-note">{link.text}</text>
              </g>
            )}
          </g>
        );
      })}
      {parts.map((part) => (
        <PartBox key={part.id} part={part} box={boxes.get(part.id) as Box} />
      ))}
    </svg>
  );
}

function boxOf({ title, at, look, lines = [] }: Part): Box {
  const perLine = look === 'class' ? CLASS_LINE : 7;
  const text = Math.max(widthOf(title, 9), ...lines.map((l) => widthOf(l, perLine)));
  return {
    x: at[0] * COLUMN,
    y: at[1] * ROW,
    width: Math.max(80, text + 24),
    height: 44 + lines.length * LINE + (look === 'store' ? 10 : 0) + (look === 'class' ? 8 : 0),
  };
}

function PartBox({ part, box }: { part: Part; box: Box }) {
  const { title, look, lines = [], here } = part;
  const { x, y, width: w, height: h } = box;
  const isClass = look === 'class';
  const first = -h / 2 + (look === 'store' ? 32 : 22);
  return (
    <g className="diagram-part" data-here={here || undefined} transform={`translate(${x} ${y})`}>
      <Shape look={look} w={w} h={h} />
      <text y={first}>{title}</text>
      {isClass && <line x1={-w / 2} x2={w / 2} y1={first + 18} y2={first + 18} />}
      {lines.map((line, i) => (
        <text
          key={line}
          className={isClass ? 'diagram-code' : 'diagram-note'}
          x={isClass ? -w / 2 + 12 : 0}
          y={first + (i + 1) * LINE + (isClass ? 10 : 0)}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

/** People are round, stores are drums, queues have slots. Everything else is a box. */
function Shape({ look, w, h }: { look: Part['look']; w: number; h: number }) {
  const [x, y] = [-w / 2, -h / 2];
  if (look === 'person') return <rect x={x} y={y} width={w} height={h} rx={h / 2} />;
  if (look === 'store') {
    return (
      <>
        <path
          d={`M ${x} ${y + 8} v ${h - 16} a ${w / 2} 8 0 0 0 ${w} 0 v ${16 - h} a ${w / 2} 8 0 0 0 ${-w} 0 Z`}
        />
        <path d={`M ${x} ${y + 8} a ${w / 2} 8 0 0 0 ${w} 0`} fill="none" />
      </>
    );
  }
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={4} />
      {look === 'queue' && <path d={`M ${x + 7} ${y} v ${h} M ${-x - 7} ${y} v ${h}`} />}
    </>
  );
}

/** How far the border of a box is from its middle, in a given direction. */
const reach = (box: Box, ux: number, uy: number) =>
  Math.min(box.width / 2 / Math.abs(ux || 1e-9), box.height / 2 / Math.abs(uy || 1e-9));
