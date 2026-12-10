export type Value = string | number | null;

/**
 * What a thing is right now. Every widget uses the same five, so colours mean the same everywhere.
 * `here` is where you are, `lit` is known or done, `found` is the answer, `waiting` is paused until
 * something else finishes, and `out` is ruled out.
 */
export type Tone = 'here' | 'lit' | 'found' | 'waiting' | 'out';

/** A name standing under a position, such as `left`. */
export interface Pointer {
  name: string;
  at: number;
}

/** Values side by side: arrays and strings. */
export interface RowView {
  kind: 'row';
  label?: string;
  values: Value[];
  tones?: Record<number, Tone>;
  pointers?: Pointer[];
  /** An inclusive range to mark, such as the current window. */
  range?: { from: number; to: number; label?: string };
  /** Draws each value as a height, for problems about bars and walls. */
  heights?: boolean;
  /** Leaves out the positions, for values that aren't a list in the code. */
  noIndex?: boolean;
}

/** A hash table: each house is a bucket, and its light is on once something lives there. */
export interface StreetView {
  kind: 'street';
  buckets: Value[][];
  /** Who is at which door. */
  visitor?: { value: Value; door: number; found?: boolean };
}

/** Single variables. */
export interface VarsView {
  kind: 'vars';
  items: [name: string, value: Value][];
}

/** A map (key to value) or, without values, a set. */
export interface MapView {
  kind: 'map';
  label: string;
  entries: [key: string | number, value?: Value][];
  here?: string | number;
  found?: string | number;
}

/** A stack or queue. The first item is the bottom of a stack or the front of a queue. */
export interface PileView {
  kind: 'stack' | 'queue';
  label: string;
  items: Value[];
  tones?: Record<number, Tone>;
}

/** One node of a tree. Without a parent it is a root. */
export interface TreeItem {
  id: string;
  value: Value;
  parent?: string;
  /** Set on every child in a binary tree. */
  side?: 'left' | 'right';
  tone?: Tone;
  /** A short label under the node, such as what a call returned. */
  note?: string;
  /** Keeps the node's place without showing it yet. */
  hidden?: boolean;
}

/** A tree seen from above: lanes that fork. Also used for recursive calls. */
export interface TreeView {
  kind: 'tree';
  label?: string;
  nodes: TreeItem[];
}

/** Cells by row and column: matrices, maps and tables of answers. */
export interface GridView {
  kind: 'grid';
  label?: string;
  rows: Value[][];
  /** Keyed by `row,column`. */
  tones?: Record<string, Tone>;
  /** Cells that can't be entered, as `row,column`. */
  walls?: string[];
  /** Shown along the edges instead of plain positions. */
  rowNames?: Value[];
  columnNames?: Value[];
}

/** One node of a linked list. */
export interface ListItem {
  id: string;
  value: Value;
  /** Where its arrow points: another node, or `null` for the end. Left out, no arrow is drawn. */
  next?: string | null;
  tone?: Tone;
  /** Marks the arrow, for example because it just changed. */
  arrowTone?: Tone;
  /** Which line of the drawing it stands on, from 0. */
  line?: number;
}

/**
 * Linked lists. Nodes keep the place they are given, in the order of `nodes`, and only the arrows
 * move. That makes it visible that rewiring a list doesn't move anything.
 */
export interface ListView {
  kind: 'list';
  label?: string;
  nodes: ListItem[];
  pointers?: { name: string; at: string | null }[];
  /** Every arrow points both ways. */
  twoWay?: boolean;
}

/** One range on a timeline. */
export interface Span {
  from: number;
  to: number;
  /** Which line of the drawing it lies on, from 0. */
  line: number;
  label?: string;
  tone?: Tone;
}

/** Ranges over a shared scale: meetings, bookings, anything with a start and an end. */
export interface TimelineView {
  kind: 'timeline';
  label?: string;
  /** The ends of the scale. Keep them the same in every step. */
  scale: { from: number; to: number };
  spans: Span[];
  /** A line across everything, such as the moment being looked at. */
  moment?: { at: number; name: string };
}

/** A place in a graph. `x` and `y` count from the top left, as `placeNodes` gives them. */
export interface GraphItem {
  id: string;
  value: Value;
  x: number;
  y: number;
  tone?: Tone;
  /** A short label under the node, such as the distance found so far. */
  note?: string;
}

export interface GraphLine {
  from: string;
  to: string;
  /** The cost of the edge. */
  label?: Value;
  tone?: Tone;
}

/** Nodes and the edges between them. */
export interface GraphView {
  kind: 'graph';
  label?: string;
  nodes: GraphItem[];
  edges: GraphLine[];
  /** Edges lead one way only. */
  arrows?: boolean;
}

export type View =
  | GraphView
  | TimelineView
  | ListView
  | GridView
  | RowView
  | StreetView
  | VarsView
  | MapView
  | PileView
  | TreeView;
