import {
  type GridView,
  layoutTree,
  type MapView,
  type PileView,
  type RowView,
  type Step,
  type StreetView,
  type TreeView,
  type Value,
  type VarsView,
  type View,
} from '@lt/viz';
import type { CSSProperties, ReactNode } from 'react';
import { House } from '../house';
import { GraphMap } from './graph';
import { LinkedList } from './linked-list';
import { Timeline } from './timeline';

/** Draws the current step. The other steps are only used to reserve room for things that grow. */
export function Views({ steps, at }: { steps: Step[]; at: number }) {
  return (
    <>
      {steps[at]?.view.map((view, i) => {
        const largest = Math.max(...steps.map((s) => sizeOf(s.view[i])));
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a view keeps its place between steps
          <Widget key={`${view.kind}-${i}`} view={view} room={largest} />
        );
      })}
    </>
  );
}

function sizeOf(view: View | undefined): number {
  if (view?.kind === 'map') return view.entries.length;
  if (view?.kind === 'stack' || view?.kind === 'queue') return view.items.length;
  if (view?.kind === 'list') {
    const at = Map.groupBy(view.pointers ?? [], (p) => p.at);
    return Math.max(0, ...[...at.values()].map((names) => names.length));
  }
  if (view?.kind === 'tree') return layoutTree(view.nodes).levels;
  if (view?.kind === 'timeline') return Math.max(0, ...view.spans.map((s) => s.line + 1));
  return 0;
}

function Widget({ view, room }: { view: View; room: number }) {
  switch (view.kind) {
    case 'row':
      return <Row view={view} />;
    case 'street':
      return <Street view={view} />;
    case 'vars':
      return <Vars view={view} />;
    case 'map':
      return <MapWidget view={view} room={room} />;
    case 'stack':
    case 'queue':
      return <Pile view={view} room={room} />;
    case 'list':
      return <LinkedList view={view} names={room} />;
    case 'timeline':
      return <Timeline view={view} lines={room} />;
    case 'grid':
      return <Grid view={view} />;
    case 'graph':
      return <GraphMap view={view} />;
    case 'tree':
      return <Tree view={view} levels={room} />;
  }
}

function Panel({
  label,
  className = '',
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={`viz-panel ${className}`}>
      {label && <figcaption>{label}</figcaption>}
      {children}
    </figure>
  );
}

/** An array as a terrace: one door per value, its index on the pavement, pointers standing below. */
function Row({ view }: { view: RowView }) {
  const { values, tones = {}, pointers = [], range, heights, noIndex } = view;
  const tallest = Math.max(1, ...values.map(Number).filter(Number.isFinite));
  return (
    <Panel label={view.label} className="viz-row">
      <ol style={{ '--count': values.length } as CSSProperties}>
        {values.map((value, i) => {
          const inRange = range && i >= range.from && i <= range.to;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a position is what this is
              key={i}
              data-tone={tones[i]}
              data-in-range={inRange || undefined}
            >
              <span
                className="viz-wall"
                style={
                  heights ? { height: `${2.75 + (Number(value) / tallest) * 6}rem` } : undefined
                }
              >
                <span className="viz-door">{show(value)}</span>
              </span>
              <span className="viz-index">{noIndex ? '\u00a0' : i}</span>
              <span className="viz-pointers">
                {pointers
                  .filter((p) => p.at === i)
                  .map((p) => (
                    <span key={p.name}>{p.name}</span>
                  ))}
              </span>
            </li>
          );
        })}
      </ol>
      {values.length === 0 && <p className="viz-empty">empty</p>}
      {range?.label && <p className="viz-range-label">{range.label}</p>}
    </Panel>
  );
}

/** A hash table as a street. A house's lights are on once something lives there. */
function Street({ view: { buckets, visitor } }: { view: StreetView }) {
  return (
    <Panel className="viz-street">
      <ol>
        {buckets.map((residents, door) => {
          const visited = visitor?.door === door;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a door number is what this is
              key={door}
              data-found={(visited && visitor.found) || undefined}
            >
              <House
                number={door + 1}
                low={door % 3 !== 1}
                state={residents.length > 0 ? 'read' : 'ahead'}
                plaque={false}
              />
              <span className="viz-plaque">{door}</span>
              <span className="viz-residents">
                {residents.map((r) => (
                  <span key={String(r)}>{show(r)}</span>
                ))}
              </span>
            </li>
          );
        })}
      </ol>
      {visitor && (
        <span
          className="viz-visitor"
          style={{ left: `${((visitor.door + 0.5) / buckets.length) * 100}%` }}
        >
          {show(visitor.value)}
        </span>
      )}
    </Panel>
  );
}

function Vars({ view }: { view: VarsView }) {
  return (
    <Panel className="viz-vars">
      <dl>
        {view.items.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{show(value)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function MapWidget({ view, room }: { view: MapView; room: number }) {
  return (
    <Panel label={view.label} className="viz-map">
      <ul>
        {view.entries.map(([key, value]) => (
          <li key={key} data-tone={toneOf(view, key)}>
            <span>{key}</span>
            {value !== undefined && <span>{show(value)}</span>}
          </li>
        ))}
        {view.entries.length === 0 && <li className="viz-empty">empty</li>}
        <Spare count={room - Math.max(1, view.entries.length)} />
      </ul>
    </Panel>
  );
}

function toneOf(view: MapView, key: string | number): string | undefined {
  if (key === view.found) return 'found';
  return key === view.here ? 'here' : undefined;
}

function Pile({ view, room }: { view: PileView; room: number }) {
  const { kind, label, items, tones = {} } = view;
  return (
    <Panel label={label} className={`viz-pile viz-${kind}`}>
      <ol>
        {items.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a position is what this is
          <li key={i} data-tone={tones[i]}>
            {show(item)}
          </li>
        ))}
        {items.length === 0 && <li className="viz-empty">empty</li>}
        <Spare count={room - Math.max(1, items.length)} />
      </ol>
      <p className="viz-ends" aria-hidden>
        {kind === 'stack' ? 'top →' : '← front'}
      </p>
    </Panel>
  );
}

/** Town blocks seen from above, one per cell. */
function Grid({ view }: { view: GridView }) {
  const { label, rows, tones = {}, walls = [], rowNames, columnNames } = view;
  const columns = Math.max(0, ...rows.map((r) => r.length));
  return (
    <Panel label={label} className="viz-map-view">
      <table className="viz-ground viz-grid" style={{ '--columns': columns } as CSSProperties}>
        <thead>
          <tr>
            <td />
            {Array.from({ length: columns }, (_, c) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a position is what this is
              <th key={c} scope="col">
                {show(columnNames?.[c] ?? c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a position is what this is
            <tr key={r}>
              <th scope="row">{show(rowNames?.[r] ?? r)}</th>
              {row.map((value, c) => {
                const key = `${r},${c}`;
                return (
                  <td key={key} data-tone={tones[key]} data-wall={walls.includes(key) || undefined}>
                    {value === null ? '' : value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** Lanes that fork, seen from above, with a house where each node is. */
function Tree({ view: { label, nodes }, levels }: { view: TreeView; levels: number }) {
  const { places, columns } = layoutTree(nodes);
  // A little room at both ends, or the outer nodes would be cut off when columns are narrow.
  const left = (x: number) => `${((x + 0.7) / (columns + 0.4)) * 100}%`;
  const top = (y: number) => `${((y + 0.5) / levels) * 100}%`;
  const shown = nodes.filter((n) => !n.hidden);
  return (
    <Panel label={label} className="viz-map-view">
      <div
        className="viz-ground viz-tree"
        data-binary={nodes.some((n) => n.side) || undefined}
        style={{ '--columns': columns, '--levels': levels } as CSSProperties}
      >
        <svg aria-hidden="true">
          {shown.map((n) => {
            const from = n.parent && places.get(n.parent);
            const to = places.get(n.id);
            if (!from || !to) return null;
            return (
              <line
                key={n.id}
                x1={left(from.x)}
                y1={top(from.y)}
                x2={left(to.x)}
                y2={top(to.y)}
                data-tone={n.tone}
              />
            );
          })}
        </svg>
        {shown.map((n) => {
          const { x, y } = places.get(n.id) ?? { x: 0, y: 0 };
          return (
            <span
              key={n.id}
              className="viz-node"
              data-tone={n.tone}
              style={{ left: left(x), top: top(y) }}
            >
              {show(n.value)}
              {n.note !== undefined && <span className="viz-note">{n.note}</span>}
            </span>
          );
        })}
      </div>
    </Panel>
  );
}

/** Invisible items that keep the box as big as it will ever get. */
function Spare({ count }: { count: number }) {
  return Array.from({ length: Math.max(0, count) }, (_, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: nothing to tell them apart by
    <li key={`spare-${i}`} className="viz-spare" aria-hidden>
      0
    </li>
  ));
}

function show(value: Value): string {
  return value === null ? '–' : String(value);
}
