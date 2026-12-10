import { expect, it } from 'vitest';
import { placeNodes } from './graph-layout';

const placesOf = (edges: [string, string][], arrows = false) => {
  const nodes = [...new Set(edges.flat())];
  return placeNodes(nodes, edges, arrows);
};

it('gives every node its own place', () => {
  const places = placesOf([
    ['a', 'b'],
    ['b', 'c'],
    ['c', 'a'],
    ['d', 'e'],
  ]);
  expect(new Set([...places.values()].map((p) => `${p.x},${p.y}`)).size).toBe(5);
});

it('draws a square without crossing lines', () => {
  const places = placesOf([
    ['a', 'b'],
    ['b', 'c'],
    ['c', 'd'],
    ['d', 'a'],
  ]);
  const [a, c] = [places.get('a'), places.get('c')];
  // Opposite corners share neither a row nor a column.
  expect(a?.x).not.toBe(c?.x);
  expect(a?.y).not.toBe(c?.y);
});

it('lets arrows lead to the right', () => {
  const places = placesOf(
    [
      ['shirt', 'tie'],
      ['tie', 'jacket'],
      ['trousers', 'jacket'],
    ],
    true,
  );
  const x = (id: string) => places.get(id)?.x ?? 0;
  expect(x('shirt')).toBeLessThanOrEqual(x('tie'));
  expect(x('tie')).toBeLessThanOrEqual(x('jacket'));
});

it('gives the same graph the same places', () => {
  const edges: [string, string][] = [
    ['a', 'b'],
    ['b', 'c'],
  ];
  expect(placesOf(edges)).toEqual(placesOf(edges));
});
