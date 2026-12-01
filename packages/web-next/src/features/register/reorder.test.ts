import type { TransactionEntity } from '@actual-app/core/types/models';
import { describe, expect, it } from 'vitest';

import { comparePreviews, reorderTarget, scheduleMoveTarget } from './reorder';

const tx = (id: string, date: string, extra: Partial<TransactionEntity> = {}) =>
  ({ id, date, account: 'a', amount: 0, ...extra }) as TransactionEntity;

// Display order: newest first.
const rows = [
  tx('a1', '2026-12-02'),
  tx('a2', '2026-12-02'),
  tx('p', '2026-12-02', { is_parent: true }),
  tx('c1', '2026-12-02', { is_child: true, parent_id: 'p' }),
  tx('c2', '2026-12-02', { is_child: true, parent_id: 'p' }),
  tx('b1', '2026-12-01'),
];

describe('reorderTarget (desktop onReorder rules)', () => {
  it('moves within a day', () => {
    expect(reorderTarget(rows, 'a2', 'a1', 'before')).toEqual({
      targetId: null,
    });
    expect(reorderTarget(rows, 'a1', 'a2', 'after')).toEqual({
      targetId: 'a2',
    });
    expect(reorderTarget(rows, 'a1', 'p', 'before')).toEqual({
      targetId: 'a2',
    });
  });
  it('rejects other days, self and after a split parent', () => {
    expect(reorderTarget(rows, 'a1', 'b1', 'before')).toBeUndefined();
    expect(reorderTarget(rows, 'a1', 'a1', 'after')).toBeUndefined();
    expect(reorderTarget(rows, 'a1', 'p', 'after')).toBeUndefined();
  });
  it('moves split lines only among siblings', () => {
    expect(reorderTarget(rows, 'c2', 'c1', 'before')).toEqual({
      targetId: null,
    });
    expect(reorderTarget(rows, 'c1', 'c2', 'after')).toEqual({
      targetId: 'c2',
    });
    expect(reorderTarget(rows, 'c1', 'a1', 'before')).toBeUndefined();
  });
});

describe('scheduled preview reorder', () => {
  const previews = [
    { id: 'a', next_date: '2026-12-01', sort_order: 3 },
    { id: 'b', next_date: '2026-12-01', sort_order: 2 },
    { id: 'c', next_date: '2026-12-01', sort_order: 1 },
    { id: 'd', next_date: '2026-12-02', sort_order: 9 },
  ];

  it('orders by date, then sort_order descending, then amount', () => {
    const shuffled = [
      previews[3],
      previews[2],
      previews[0],
      previews[1],
      { id: 'e', next_date: '2026-12-01', sort_order: 1, amount: -5 },
    ];
    expect(
      shuffled
        .map(p => ({ amount: 0, ...p }))
        .sort(comparePreviews)
        .map(p => p.id),
    ).toEqual(['a', 'b', 'e', 'c', 'd']);
  });

  it('moves among previews of the same date only', () => {
    expect(scheduleMoveTarget(previews, 'c', 'a', 'after')).toEqual({
      targetId: 'a',
    });
    expect(scheduleMoveTarget(previews, 'c', 'a', 'before')).toEqual({
      targetId: null,
    });
    expect(scheduleMoveTarget(previews, 'a', 'c', 'before')).toEqual({
      targetId: 'b',
    });
    expect(scheduleMoveTarget(previews, 'a', 'd', 'after')).toBeUndefined();
    expect(scheduleMoveTarget(previews, 'a', 'a', 'after')).toBeUndefined();
  });
});
