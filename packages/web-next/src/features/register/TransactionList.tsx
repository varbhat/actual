import type { MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Virtualized register body (TanStack Virtual). Rows are measured so the
// inline editor (taller) and split children fit naturally.
import type { TransactionEntity } from '@actual-app/core/types/models';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useFormatDate } from '#lib/useFormatDate';

import type { DropPos } from './reorder';
import { TransactionEditor } from './TransactionEditor';
import type { EditorDraft } from './TransactionEditor';
import { TransactionRow } from './TransactionRow';
import type { Lookups } from './useLookups';

export type ListItem =
  | { kind: 'new'; key: string; draft: EditorDraft }
  | {
      kind: 'tx';
      key: string;
      tx: TransactionEntity;
      child: boolean;
      preview?: boolean;
      draft: EditorDraft;
    };

export function TransactionList({
  items,
  columns,
  showAccount,
  showBalance,
  balances,
  lookups,
  selected,
  focusedId,
  editingId,
  onSelect,
  onEdit,
  onCategorize,
  focusCategoryId,
  onFilter,
  onCancelEdit,
  onSaveEdit,
  onToggleCleared,
  onTagClick,
  onRowContextMenu,
  onMakeSchedule,
  onReachEnd,
  emptyText,
  expandedSplits,
  onToggleSplit,
  onReorder,
}: {
  items: ListItem[];
  columns: string;
  showAccount: boolean;
  showBalance: boolean;
  balances: Map<string, number> | null;
  lookups: Lookups;
  selected: Set<string>;
  /** Keyboard-focused row (scrolled into view when it changes). */
  focusedId?: string | null;
  editingId: string | null;
  onSelect: (id: string, e: MouseEvent) => void;
  onEdit: (id: string) => void;
  onCategorize?: (id: string) => void;
  /** Row being edited from its "Categorize" pill (focus the category). */
  focusCategoryId?: string | null;
  onFilter?: (
    field: 'payee' | 'category' | 'account',
    value: string,
    exclude: boolean,
  ) => void;
  onCancelEdit: () => void;
  onSaveEdit: (draft: EditorDraft, addAnother: boolean) => void;
  onToggleCleared: (tx: TransactionEntity) => void;
  onTagClick?: (tag: string) => void;
  onRowContextMenu?: (id: string, e: MouseEvent) => void;
  onMakeSchedule?: (draft: EditorDraft) => void;
  onReachEnd: () => void;
  emptyText: string;
  /** Split parents whose children are shown; omit to always show them. */
  expandedSplits?: (id: string) => boolean;
  onToggleSplit?: (id: string) => void;
  /** Drag-to-reorder within a day; omit to disable (sorted/filtered views). */
  onReorder?: (id: string, targetId: string, pos: DropPos) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string; pos: DropPos } | null>(null);
  const { t } = useTranslation();
  const parentRef = useRef<HTMLDivElement>(null);
  const formatDate = useFormatDate();
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: i => (items[i].kind === 'new' ? 96 : 40),
    overscan: 12,
    getItemKey: i => items[i].key,
  });
  const focusIndex = focusedId
    ? items.findIndex(i => i.kind === 'tx' && !i.child && i.tx.id === focusedId)
    : -1;
  useEffect(() => {
    if (focusIndex >= 0) virtualizer.scrollToIndex(focusIndex);
  }, [focusIndex, virtualizer]);
  const virtualItems = virtualizer.getVirtualItems();
  const last = virtualItems[virtualItems.length - 1];
  if (last && last.index >= items.length - 10) queueMicrotask(onReachEnd);

  return (
    <div
      ref={parentRef}
      className="scrollbar-thin min-h-0 flex-1 overflow-auto"
      role="rowgroup"
      aria-label={t('Transactions')}
    >
      {items.length === 0 ? (
        <div className="py-16 text-center text-[13px] text-ink-muted">
          {emptyText}
        </div>
      ) : (
        <div
          style={{ height: virtualizer.getTotalSize(), position: 'relative' }}
        >
          {virtualItems.map(v => {
            const item = items[v.index];
            const rowId = item.kind === 'new' ? null : item.tx.id;
            const draggable =
              !!onReorder &&
              item.kind !== 'new' &&
              !item.preview &&
              editingId !== rowId;
            const indicator = drop && drop.id === rowId ? drop.pos : null;
            return (
              <div
                key={v.key}
                data-index={v.index}
                ref={virtualizer.measureElement}
                draggable={draggable}
                onDragStart={
                  draggable && rowId
                    ? e => {
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', rowId);
                        setDragId(rowId);
                      }
                    : undefined
                }
                onDragOver={
                  dragId && rowId && item.kind !== 'new' && !item.preview
                    ? e => {
                        e.preventDefault();
                        const r = e.currentTarget.getBoundingClientRect();
                        const pos: DropPos =
                          e.clientY < r.top + r.height / 2 ? 'before' : 'after';
                        if (drop?.id !== rowId || drop.pos !== pos) {
                          setDrop({ id: rowId, pos });
                        }
                      }
                    : undefined
                }
                onDrop={
                  dragId && rowId
                    ? e => {
                        e.preventDefault();
                        if (drop && onReorder) {
                          onReorder(dragId, rowId, drop.pos);
                        }
                        setDragId(null);
                        setDrop(null);
                      }
                    : undefined
                }
                onDragEnd={() => {
                  setDragId(null);
                  setDrop(null);
                }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  transform: `translateY(${v.start}px)`,
                  opacity: dragId === rowId ? 0.5 : undefined,
                }}
              >
                {indicator && (
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-primary ${indicator === 'before' ? 'top-0' : 'bottom-0'}`}
                  />
                )}
                {item.kind === 'new' ? (
                  <TransactionEditor
                    initial={item.draft}
                    columns={columns}
                    showAccount={showAccount}
                    lookups={lookups}
                    isNew
                    onMakeSchedule={onMakeSchedule}
                    onCancel={onCancelEdit}
                    onSave={onSaveEdit}
                  />
                ) : editingId === item.tx.id ? (
                  <TransactionEditor
                    initial={item.draft}
                    columns={columns}
                    showAccount={showAccount}
                    lookups={lookups}
                    isNew={false}
                    focusCategory={focusCategoryId === item.tx.id}
                    onCancel={onCancelEdit}
                    onSave={onSaveEdit}
                  />
                ) : (
                  <TransactionRow
                    transaction={item.tx}
                    lookups={lookups}
                    columns={columns}
                    showAccount={showAccount}
                    balance={
                      showBalance
                        ? (balances?.get(item.tx.id) ?? null)
                        : undefined
                    }
                    selected={selected.has(
                      item.child ? (item.tx.parent_id ?? '') : item.tx.id,
                    )}
                    focused={!item.child && item.tx.id === focusedId}
                    onContextMenu={
                      onRowContextMenu
                        ? e => {
                            e.preventDefault();
                            onRowContextMenu(item.tx.id, e);
                          }
                        : undefined
                    }
                    onSelect={e =>
                      onSelect(
                        item.child
                          ? (item.tx.parent_id ?? item.tx.id)
                          : item.tx.id,
                        e,
                      )
                    }
                    onFilter={onFilter}
                    onCategorize={
                      onCategorize ? () => onCategorize(item.tx.id) : undefined
                    }
                    onEdit={() =>
                      onEdit(
                        item.child
                          ? (item.tx.parent_id ?? item.tx.id)
                          : item.tx.id,
                      )
                    }
                    onToggleCleared={() => onToggleCleared(item.tx)}
                    onTagClick={onTagClick}
                    isChild={item.child}
                    isPreview={item.preview}
                    dateText={formatDate(item.tx.date)}
                    splitExpanded={expandedSplits?.(item.tx.id)}
                    onToggleSplit={
                      item.tx.is_parent && !item.child && onToggleSplit
                        ? () => onToggleSplit(item.tx.id)
                        : undefined
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
