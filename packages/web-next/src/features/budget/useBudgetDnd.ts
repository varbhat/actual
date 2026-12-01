import type { DragEvent } from 'react';
import { useSyncExternalStore } from 'react';

// Drag-and-drop reordering of categories and groups (Actual's
// `category-move` / `category-group-move`). A drop inserts before the target.
import { useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';

type Dragged = { kind: 'category' | 'group'; id: string };

let dragged: Dragged | null = null;
let over: string | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(s => s());

function useOver() {
  return useSyncExternalStore(
    cb => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => over,
  );
}

export function useBudgetDnd(
  kind: 'category' | 'group',
  id: string,
  groupId: string,
) {
  const queryClient = useQueryClient();
  const current = useOver();
  const accepts = () =>
    !!dragged &&
    dragged.id !== id &&
    (dragged.kind === kind ||
      (dragged.kind === 'category' && kind === 'group'));
  return {
    isOver: current === id,
    handleProps: {
      draggable: true,
      onDragStart: (e: DragEvent) => {
        dragged = { kind, id };
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
      },
      onDragEnd: () => {
        dragged = null;
        over = null;
        emit();
      },
    },
    dropProps: {
      onDragOver: (e: DragEvent) => {
        if (!accepts()) return;
        e.preventDefault();
        if (over !== id) {
          over = id;
          emit();
        }
      },
      onDragLeave: () => {
        if (over === id) {
          over = null;
          emit();
        }
      },
      onDrop: async (e: DragEvent) => {
        if (!accepts() || !dragged) return;
        e.preventDefault();
        const d = dragged;
        dragged = null;
        over = null;
        emit();
        if (d.kind === 'group') {
          await send('category-group-move', { id: d.id, targetId: id });
        } else if (kind === 'group') {
          await send('category-move', { id: d.id, groupId, targetId: null });
        } else {
          await send('category-move', { id: d.id, groupId, targetId: id });
        }
        await queryClient.invalidateQueries();
      },
    },
  };
}
