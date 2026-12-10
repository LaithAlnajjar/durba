import { describe, expect, it } from 'vitest';
import { layoutList } from './list-layout';

const shapes = (nodes: Parameters<typeof layoutList>[0]) =>
  layoutList(nodes).arrows.map((a) => `${a.from}>${a.to} ${a.shape}`);

describe('layoutList', () => {
  it('draws neighbours straight and jumps over nodes in between', () => {
    expect(
      shapes([
        { id: 'a', value: 1, next: 'c' },
        { id: 'b', value: 2, next: 'a' },
        { id: 'c', value: 3, next: null },
      ]),
    ).toEqual(['a>c over', 'b>a straight', 'c>null end-right']);
  });

  it('puts the end on the left when the next node points back', () => {
    expect(
      shapes([
        { id: 'a', value: 1, next: null },
        { id: 'b', value: 2, next: 'a' },
      ]),
    ).toEqual(['a>null end-left', 'b>a straight']);
  });

  it('gives each line its own places', () => {
    const { places, columns, lines, arrows } = layoutList([
      { id: 'a', value: 1, next: 'c' },
      { id: 'b', value: 2 },
      { id: 'c', value: 3, line: 1 },
    ]);
    expect(places.get('c')).toEqual({ x: 0, y: 1 });
    expect({ columns, lines }).toEqual({ columns: 2, lines: 2 });
    expect(arrows).toEqual([{ from: 'a', to: 'c', shape: 'straight' }]);
  });
});
