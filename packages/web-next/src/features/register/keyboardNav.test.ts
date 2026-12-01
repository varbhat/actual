import { describe, expect, it } from 'vitest';

import { moveFocus, toggleRange, toggleSelection } from './keyboardNav';

const ids = ['a', 'b', 'c', 'd'];

describe('register keyboard navigation', () => {
  it('moves focus and clamps at the ends', () => {
    expect(moveFocus(ids, null, 1)).toBe('a');
    expect(moveFocus(ids, null, -1)).toBe('d');
    expect(moveFocus(ids, 'b', 1)).toBe('c');
    expect(moveFocus(ids, 'a', -1)).toBe('a');
    expect(moveFocus(ids, 'd', 1)).toBe('d');
    expect(moveFocus(ids, 'gone', 1)).toBe('a');
    expect(moveFocus([], null, 1)).toBeNull();
  });

  it('toggles one row', () => {
    expect([...toggleSelection(new Set(['a']), 'b')]).toEqual(['a', 'b']);
    expect([...toggleSelection(new Set(['a']), 'a')]).toEqual([]);
  });

  it('toggles a range from the anchor', () => {
    expect([...toggleRange(ids, new Set(['a']), 'a', 'c')].sort()).toEqual([
      'a',
      'b',
      'c',
    ]);
    expect([...toggleRange(ids, new Set(ids), 'd', 'b')].sort()).toEqual(['a']);
    expect([...toggleRange(ids, new Set(), null, 'b')]).toEqual(['b']);
  });
});
