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

export type View = GridView | RowView | StreetView | VarsView | MapView | PileView | TreeView;
