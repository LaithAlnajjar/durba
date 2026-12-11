import { describe, expect, it } from 'vitest';
import { layoutTree } from './tree-layout';

const at = (layout: ReturnType<typeof layoutTree>, id: string) => layout.places.get(id);

describe('layoutTree', () => {
  it('puts a parent above the middle of its children', () => {
    const layout = layoutTree([
      { id: 'a', value: 'a' },
      { id: 'b', value: 'b', parent: 'a' },
      { id: 'c', value: 'c', parent: 'a' },
      { id: 'd', value: 'd', parent: 'a' },
    ]);
    expect(at(layout, 'a')).toEqual({ x: 1, y: 0 });
    expect(at(layout, 'd')).toEqual({ x: 2, y: 1 });
    expect(layout).toMatchObject({ columns: 3, levels: 2 });
  });

  it('keeps an only child of a binary tree on its own side', () => {
    const layout = layoutTree([
      { id: '5', value: 5 },
      { id: '8', value: 8, parent: '5', side: 'right' },
      { id: '7', value: 7, parent: '8', side: 'left' },
    ]);
    expect(Object.fromEntries(layout.places)).toEqual({
      5: { x: 0, y: 0 },
      7: { x: 1, y: 2 },
      8: { x: 2, y: 1 },
    });
  });
});
