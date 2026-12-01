import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, GripVertical } from 'lucide-react';

import { Amount } from '#components/shell/SidebarAmount';
import { cn } from '#components/ui/cn';
import { ContextMenu } from '#components/ui/ContextMenu';
import { send } from '#lib/backend';

import { currentDrag, endDrag, halfOf, startDrag, useTreeDrop } from './dnd';
import { TreeNameDialog } from './TreeNameDialog';

/** Account group header (drag to reorder; drop an account on it to move it in). */
export function TreeGroup({
  groupId,
  name,
  total,
  failedCount,
  open,
  onToggle,
  children,
}: {
  groupId: string;
  name: string;
  total: number;
  failedCount: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const drop = useTreeDrop();
  const [over, setOver] = useState<'before' | 'after' | 'on' | null>(null);
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  // Desktop's group context menu: Rename group / Delete group.
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [renaming, setRenaming] = useState(false);
  return (
    <div className="mt-1">
      <button
        type="button"
        draggable
        aria-expanded={open}
        onClick={onToggle}
        onContextMenu={e => {
          e.preventDefault();
          setMenu({ x: e.clientX, y: e.clientY });
        }}
        onDragStart={e => startDrag({ kind: 'group', id: groupId }, e)}
        onDragEnd={() => {
          endDrag();
          setOver(null);
        }}
        onDragOver={e => {
          const d = currentDrag();
          if (!d || (d.kind === 'group' && d.id === groupId)) return;
          e.preventDefault();
          setOver(d.kind === 'account' ? 'on' : halfOf(e));
        }}
        onDragLeave={() => setOver(null)}
        onDrop={e => {
          e.preventDefault();
          const d = currentDrag();
          const position = d?.kind === 'account' ? 'on' : halfOf(e);
          setOver(null);
          void drop({ kind: 'group', groupId, position });
        }}
        className={cn(
          'group/g flex h-7 w-full items-center gap-1 rounded-md pr-1.5 pl-1 text-[12px] font-semibold text-shell-muted hover:text-shell-text',
          over === 'on' && 'bg-shell-hover text-shell-text',
          over === 'before' && 'shadow-[inset_0_2px_0_var(--color-shell-text)]',
          over === 'after' && 'shadow-[inset_0_-2px_0_var(--color-shell-text)]',
        )}
      >
        <GripVertical
          aria-hidden
          className="size-3 shrink-0 opacity-0 group-hover/g:opacity-60"
        />
        {open ? (
          <ChevronDown className="size-3.5 shrink-0" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0" />
        )}
        <span className="min-w-0 flex-1 truncate text-left">{name}</span>
        {failedCount > 0 && (
          <span className="rounded-full bg-progress-overspent px-1.5 text-[10px] text-white">
            {failedCount}
          </span>
        )}
        <Amount value={total} className="text-[12px]" />
      </button>
      {open && <ul className="space-y-0.5">{children}</ul>}
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            { label: t('Rename group'), onClick: () => setRenaming(true) },
            {
              label: t('Delete group'),
              danger: true,
              onClick: async () => {
                if (
                  !window.confirm(
                    t(
                      'Are you sure you want to delete the group "{{name}}"? Any accounts in it will be kept but left ungrouped.',
                      { name },
                    ),
                  )
                ) {
                  return;
                }
                await send('account-group-delete', { id: groupId });
                await queryClient.invalidateQueries();
              },
            },
          ]}
        />
      )}
      {renaming && (
        <TreeNameDialog
          title={t('Rename group')}
          label={t('Group name')}
          initial={name}
          onClose={() => setRenaming(false)}
          onSave={async next => {
            await send('account-group-update', { id: groupId, name: next });
            await queryClient.invalidateQueries();
          }}
        />
      )}
    </div>
  );
}
