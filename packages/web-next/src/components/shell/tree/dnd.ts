// Drag state for the sidebar account tree (HTML5 drag and drop can't read the
// payload during dragover, so the dragged item is kept here).
import type { DragEvent } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { useAccountGroups, useAccounts } from '#lib/data';

import { computeAccountMove, computeGroupMove } from './accountTreeMoves';
import type { AccountDropTarget } from './accountTreeMoves';

export type Dragged = { kind: 'account' | 'group'; id: string } | null;
let dragged: Dragged = null;

export function startDrag(d: NonNullable<Dragged>, e: DragEvent) {
  dragged = d;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', d.id);
}
export function endDrag() {
  dragged = null;
}
export function currentDrag() {
  return dragged;
}

/** "before" or "after" depending on which half of the element the pointer is over. */
export function halfOf(e: DragEvent): 'before' | 'after' {
  const r = e.currentTarget.getBoundingClientRect();
  return e.clientY < r.top + r.height / 2 ? 'before' : 'after';
}

/** Applies a drop like desktop-client's useAccountTreeDragAndDrop. */
export function useTreeDrop() {
  const { data: accounts = [] } = useAccounts();
  const { data: groups = [] } = useAccountGroups();
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['accounts'] }),
      queryClient.invalidateQueries({ queryKey: ['account_groups'] }),
    ]);
  return async (target: AccountDropTarget) => {
    const d = dragged;
    dragged = null;
    if (!d) return;
    if (d.kind === 'group') {
      if (target.kind !== 'group' || target.position === 'on') return;
      const move = computeGroupMove({
        groups: [...groups].sort((a, b) => a.sort_order - b.sort_order),
        draggedId: d.id,
        targetId: target.groupId,
        position: target.position,
      });
      if (move) await send('account-group-move', move);
    } else {
      const move = computeAccountMove({
        accounts,
        liveGroupIds: new Set(groups.map(g => g.id)),
        draggedId: d.id,
        target,
      });
      if (move) await send('account-move', move);
    }
    await refresh();
  };
}
