// Pure helpers for the register's keyboard navigation (desktop's J/K,
// ↑/↓, Space and Shift+Space).

/** The row id `delta` rows away from `current` (first/last row when none). */
export function moveFocus(
  ids: string[],
  current: string | null,
  delta: number,
): string | null {
  if (!ids.length) return null;
  const i = current ? ids.indexOf(current) : -1;
  if (i === -1) return delta > 0 ? ids[0] : ids[ids.length - 1];
  return ids[Math.min(ids.length - 1, Math.max(0, i + delta))];
}

/** Space: toggle `id` in the selection. */
export function toggleSelection(selected: Set<string>, id: string) {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/**
 * Shift+Space: the rows from the most recently selected one (`anchor`) to
 * `id` all take the opposite of `id`'s current state (desktop's range select).
 */
export function toggleRange(
  ids: string[],
  selected: Set<string>,
  anchor: string | null,
  id: string,
) {
  const a = anchor ? ids.indexOf(anchor) : -1;
  const b = ids.indexOf(id);
  if (b === -1) return selected;
  if (a === -1) return toggleSelection(selected, id);
  const [from, to] = a < b ? [a, b] : [b, a];
  const select = !selected.has(id);
  const next = new Set(selected);
  for (const rowId of ids.slice(from, to + 1)) {
    if (select) next.add(rowId);
    else next.delete(rowId);
  }
  return next;
}
