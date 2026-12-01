import { describe, expect, it } from 'vitest';

import { compact } from './layout';

describe('dashboard compact', () => {
  it('moves boxes up into empty rows', () => {
    const out = compact([
      { id: 'a', x: 0, y: 0, width: 6, height: 2 },
      { id: 'b', x: 0, y: 5, width: 4, height: 2 },
    ]);
    expect(out.find(b => b.id === 'b')?.y).toBe(2);
  });

  it('keeps side-by-side boxes on the same row', () => {
    const out = compact([
      { id: 'a', x: 0, y: 3, width: 6, height: 2 },
      { id: 'b', x: 6, y: 3, width: 6, height: 2 },
    ]);
    expect(out.map(b => b.y)).toEqual([0, 0]);
  });

  it('pushes others below a pinned (dragged) box', () => {
    const out = compact(
      [
        { id: 'a', x: 0, y: 0, width: 12, height: 2 },
        { id: 'drag', x: 0, y: 0, width: 12, height: 1 },
      ],
      'drag',
    );
    expect(out.find(b => b.id === 'drag')?.y).toBe(0);
    expect(out.find(b => b.id === 'a')?.y).toBe(1);
  });

  it('clamps boxes inside the 12 columns', () => {
    expect(compact([{ id: 'a', x: 10, y: 0, width: 4, height: 1 }])[0].x).toBe(
      8,
    );
  });
});
