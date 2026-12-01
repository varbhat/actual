// Keeps TanStack Query caches fresh. loot-core pushes:
//  - `sync-event` with the tables that changed (local edits, undo, remote sync)
//  - `cells-changed` when spreadsheet (budget) values recompute
//  - `prefs-updated` when synced metadata prefs (e.g. the budget name) arrive
//    from another device or after a sync reset
// Query keys start with the table names they read, so we invalidate by table.
import type { QueryClient } from '@tanstack/react-query';

import { listen } from './backend';
import { budgetFileKeys } from './budget-file';

function invalidateTables(queryClient: QueryClient, tables: Iterable<string>) {
  const set = new Set(tables);
  void queryClient.invalidateQueries({
    predicate: query =>
      query.queryKey.some(part => typeof part === 'string' && set.has(part)),
  });
}

export function wireSyncInvalidation(queryClient: QueryClient): () => void {
  const unlistenSync = listen('sync-event', event => {
    if (event.type === 'applied' || event.type === 'success') {
      invalidateTables(queryClient, event.tables);
    }
  });
  const unlistenCells = listen('cells-changed', () => {
    invalidateTables(queryClient, ['zero_budgets', 'reflect_budgets']);
  });
  const unlistenUndo = listen('undo-event', event => {
    invalidateTables(queryClient, event.tables ?? []);
  });
  // Desktop's Settings reloads metadata prefs on this event; reload every
  // pref query plus the open budget's metadata (name in the budget menu).
  const unlistenPrefs = listen('prefs-updated', () => {
    void queryClient.invalidateQueries({ queryKey: ['preferences'] });
    void queryClient.invalidateQueries({ queryKey: budgetFileKeys.metadata });
  });
  return () => {
    unlistenPrefs();
    unlistenSync();
    unlistenCells();
    unlistenUndo();
  };
}
