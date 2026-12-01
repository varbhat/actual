// Drag-to-reorder within a day: desktop TransactionList's onReorder rules,
// returning the `targetId` for loot-core's `transaction-move` (the moved
// transaction goes AFTER targetId; null = top of its date / of its siblings).
import type { TransactionEntity } from '@actual-app/core/types/models';

export type DropPos = 'before' | 'after';

/**
 * `rows` are the register's rows in display order (top-level and children,
 * no scheduled previews). Returns `undefined` when the drop isn't allowed.
 */
export function reorderTarget(
  rows: TransactionEntity[],
  id: string,
  targetId: string,
  pos: DropPos,
): { targetId: string | null } | undefined {
  if (id === targetId) return undefined;
  const dragged = rows.find(t => t.id === id);
  if (!dragged) return undefined;

  // Split lines: only among their siblings.
  if (dragged.is_child && dragged.parent_id) {
    const siblings = rows.filter(t => t.parent_id === dragged.parent_id);
    const idx = siblings.findIndex(t => t.id === targetId);
    if (idx === -1) return undefined;
    if (pos === 'after') return { targetId };
    return { targetId: idx > 0 ? siblings[idx - 1].id : null };
  }

  const list = rows.filter(t => !t.is_child);
  const idx = list.findIndex(t => t.id === targetId);
  if (idx === -1) return undefined;
  const target = list[idx];
  // Only within the same date (the register is date-sorted).
  if (target.date !== dragged.date) return undefined;
  if (pos === 'after') {
    // Never directly after a split parent (its children follow it).
    if (target.is_parent) return undefined;
    return { targetId };
  }
  const above = idx > 0 ? list[idx - 1] : null;
  return {
    targetId: above && above.date === dragged.date ? above.id : null,
  };
}

type PreviewLike = {
  id: string;
  next_date?: string | null;
  sort_order?: number | null;
  amount?: number;
};

/**
 * Display order of the scheduled-preview band: by date (earliest first, the
 * band's YNAB order), then desktop's within-a-day order — `sort_order`
 * descending, then amount.
 */
export function comparePreviews(a: PreviewLike, b: PreviewLike): number {
  return (
    (a.next_date ?? '').localeCompare(b.next_date ?? '') ||
    (b.sort_order ?? 0) - (a.sort_order ?? 0) ||
    (a.amount ?? 0) - (b.amount ?? 0)
  );
}

/**
 * Desktop's preview reorder: a scheduled preview only moves among previews
 * of the same date. Returns the `targetId` for `schedule/move` (the moved
 * schedule goes after it; null = first of the day), or undefined.
 */
export function scheduleMoveTarget(
  previews: PreviewLike[],
  id: string,
  targetId: string,
  pos: DropPos,
): { targetId: string | null } | undefined {
  if (id === targetId) return undefined;
  const dragged = previews.find(p => p.id === id);
  const target = previews.find(p => p.id === targetId);
  if (!dragged || !target || target.next_date !== dragged.next_date) {
    return undefined;
  }
  if (pos === 'after') return { targetId };
  const sameDay = previews.filter(p => p.next_date === dragged.next_date);
  const idx = sameDay.findIndex(p => p.id === targetId);
  return { targetId: idx > 0 ? sameDay[idx - 1].id : null };
}
