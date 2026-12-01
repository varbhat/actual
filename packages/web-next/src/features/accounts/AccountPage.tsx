import type { MouseEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Account register page (YNAB register layout, Actual behaviour).
import { validForMerge } from '@actual-app/core/shared/merge';
import { validForTransfer } from '@actual-app/core/shared/transfer';
import type {
  NewRuleEntity,
  RuleConditionEntity,
  ScheduleEntity,
  TransactionEntity,
  TransactionFilterEntity,
} from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { FilterBar } from '#components/filters/FilterBar';
import { SavedFiltersMenu } from '#components/filters/SavedFiltersMenu';
import { cn } from '#components/ui/cn';
import { ContextMenu } from '#components/ui/ContextMenu';
import { toast } from '#components/ui/Toast';
import { useSyncAccounts } from '#features/banksync/useBankSync';
import { AccountGroupDialog } from '#features/register/AccountGroupDialog';
import { AccountHeader } from '#features/register/AccountHeader';
import { AccountMenu } from '#features/register/AccountMenu';
import { AccountNotesDialog } from '#features/register/AccountNotesDialog';
import { amountOf } from '#features/register/amountOf';
import { BalanceHistory } from '#features/register/BalanceHistory';
import { BalanceStrip } from '#features/register/BalanceStrip';
import { canMakeSplit } from '#features/register/batchEdit';
import type { BatchValue, NotesMode } from '#features/register/batchEdit';
import { BulkActionBar } from '#features/register/BulkActionBar';
import { BulkEditDialog } from '#features/register/BulkEditDialog';
import type { BulkField } from '#features/register/BulkEditDialog';
import { CloseAccountDialog } from '#features/register/CloseAccountDialog';
import {
  registerLayout,
  useRegisterColumns,
} from '#features/register/columnConfig';
import { ColumnResizer } from '#features/register/ColumnResizer';
import type { ResizableColumn } from '#features/register/columns';
import { draftFrom } from '#features/register/draft';
import type { EditorDraft } from '#features/register/draft';
import { ImportDialog } from '#features/register/ImportDialog';
import {
  moveFocus,
  toggleRange,
  toggleSelection,
} from '#features/register/keyboardNav';
import { ManageColumnsDialog } from '#features/register/ManageColumnsDialog';
import { ReconcileBanner } from '#features/register/ReconcileBanner';
import { ReconciledConfirmDialog } from '#features/register/ReconciledConfirmDialog';
import { ReconcilePopover } from '#features/register/ReconcilePopover';
import { RegisterToolbar } from '#features/register/RegisterToolbar';
import { RenameAccountPopover } from '#features/register/RenameAccountPopover';
import { reorderTarget } from '#features/register/reorder';
import { ScheduledPreview } from '#features/register/ScheduledPreview';
import { ScheduleLinkDialog } from '#features/register/ScheduleLinkDialog';
import { SortHeader } from '#features/register/SortHeader';
import type { RegisterSort } from '#features/register/SortHeader';
import { accountsToSync } from '#features/register/syncTargets';
import { TransactionList } from '#features/register/TransactionList';
import type { ListItem } from '#features/register/TransactionList';
import { useBatchActions } from '#features/register/useBatchActions';
import { useLookups } from '#features/register/useLookups';
import type { ViewOptions } from '#features/register/ViewMenu';
import { RuleEditorDialog } from '#features/rules/RuleEditorDialog';
import { ScheduleEditorDialog } from '#features/schedules/ScheduleEditorDialog';
import { q, runQuery, send } from '#lib/backend';
import { useAccounts } from '#lib/data';
import { useSyncedPref } from '#lib/prefs';
import {
  createReconciliationTransaction,
  finishReconciliation,
} from '#lib/reconcile';
import { useSchedules } from '#lib/schedules';
import {
  accountFilter,
  registerQuery,
  useAccountTotals,
  useRegister,
  useTransactionActions,
} from '#lib/transactions';
import { useLocalState } from '#lib/ui-state';

const PAGE = 300;

const uncategorizedFilter = accountFilter('uncategorized') as Record<
  string,
  unknown
>;

export function AccountPage({
  accountId,
  initialSearch,
  initialConditions,
}: {
  accountId: string | null;
  initialSearch?: string;
  /** Filter to start with (budget Spent → register drill-down). */
  initialConditions?: RuleConditionEntity[];
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: accounts = [] } = useAccounts();
  const account = accountId
    ? accounts.find(a => a.id === accountId)
    : undefined;
  const scope = accountId ?? 'all';
  const lookups = useLookups();
  const actions = useTransactionActions();
  const batch = useBatchActions();
  const { data: scheduleData } = useSchedules();
  const [syncTransferDate] = useSyncedPref('sync-transfer-date');
  const [linking, setLinking] = useState(false);
  const [viewSchedule, setViewSchedule] = useState<ScheduleEntity | null>(null);
  /** "Show" on a selection: the register narrowed to these ids (desktop). */
  const [shownIds, setShownIds] = useState<string[] | null>(null);
  /** Split parents toggled away from the view's default expand/collapse. */
  const [toggledSplits, setToggledSplits] = useState<Set<string>>(new Set());

  const [search, setSearch] = useState(initialSearch ?? '');
  const [debounced, setDebounced] = useState(initialSearch ?? '');
  useEffect(() => {
    const id = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(id);
  }, [search]);
  const [view, setView] = useLocalState<ViewOptions>(`register-view-${scope}`, {
    showReconciled: true,
    showBalance: !!accountId,
    showCleared: true,
  });
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [anchor, setAnchor] = useState<string | null>(null);
  /** Keyboard row focus (J/K, ↑/↓; Space selects it). */
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const filterRef = useRef<HTMLSpanElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusCategoryId, setFocusCategoryId] = useState<string | null>(null);
  // "Needs category": only transactions still to be categorized (the
  // Uncategorized view's rule, within this register).
  const [needsCategory, setNeedsCategory] = useState(false);
  const [adding, setAdding] = useState<EditorDraft | null>(null);
  const [bulkField, setBulkField] = useState<BulkField | null>(null);
  const [reconcileTarget, setReconcileTarget] = useState<number | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [grouping, setGrouping] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState<EditorDraft | null>(null);
  const [scheduleLinkIds, setScheduleLinkIds] = useState<string[]>([]);
  const [chartPref, setChartPref] = useSyncedPref(
    `show-account-${accountId ?? 'all'}-net-worth-chart` as never,
  );
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(
    null,
  );
  const [ruleDefaults, setRuleDefaults] =
    useState<Partial<NewRuleEntity> | null>(null);
  const [conditions, setConditions] = useState<RuleConditionEntity[]>(
    initialConditions ?? [],
  );
  const [conditionsOp, setConditionsOp] = useState<'and' | 'or'>('and');
  const [sort, setSort] = useState<RegisterSort>(null);
  const [savedFilter, setSavedFilter] =
    useState<TransactionFilterEntity | null>(null);
  // Actual's transaction filters → AQL, via loot-core.
  const { data: aqlFilters } = useQuery({
    queryKey: ['register-filters', conditions, conditionsOp],
    queryFn: async () => {
      if (!conditions.length) return [];
      const { filters } = (await send('make-filters-from-conditions', {
        conditions,
      })) as { filters: Record<string, unknown>[] };
      return [{ [conditionsOp === 'or' ? '$or' : '$and']: filters }];
    },
  });

  useEffect(() => {
    setSelected(new Set());
    setFocusedId(null);
    setEditingId(null);
    setAdding(null);
    setReconcileTarget(null);
    setLimit(PAGE);
    setShownIds(null);
  }, [scope]);

  // "Filter by this value" from a cell or the row menu: payee/category/
  // account is (or, excluding, is not) the value; replaces an opposite or
  // duplicate condition on the same value.
  const filterBy = (
    field: 'payee' | 'category' | 'account',
    value: string,
    exclude = false,
  ) =>
    setConditions(prev => [
      ...prev.filter(c => !(c.field === field && c.value === value)),
      {
        field,
        op: exclude ? 'isNot' : 'is',
        value,
        type: 'id',
      } as RuleConditionEntity,
    ]);
  const filtering =
    !!debounced || conditions.length > 0 || !!shownIds || needsCategory;
  const canShowBalance = !!accountId && !filtering && !sort;
  const options = {
    scope,
    search: debounced,
    showReconciled: view.showReconciled,
    filters: [
      ...(aqlFilters ?? []),
      ...(shownIds ? [{ id: { $oneof: shownIds } }] : []),
      ...(needsCategory ? [uncategorizedFilter] : []),
    ],
    sort,
    limit,
  };
  const { data: uncategorizedCount } = useQuery({
    queryKey: ['transactions', 'needs-category-count', scope],
    queryFn: () =>
      runQuery<number>(
        registerQuery({
          scope,
          search: '',
          showReconciled: true,
          filters: [uncategorizedFilter],
          limit: 0,
        }).calculate({ $count: '$id' }),
      ),
  });
  // Desktop's "Filtered balance": the sum of everything the filters match.
  const { data: filteredTotal } = useQuery({
    queryKey: ['transactions', 'filtered-total', { ...options, limit: 0 }],
    enabled: filtering,
    queryFn: () =>
      runQuery<number>(registerQuery(options).calculate({ $sum: '$amount' })),
  });
  const { data } = useRegister(options);
  const { data: totals } = useAccountTotals(scope);
  const showAccount = !accountId;
  const { entries: columnEntries, save: saveColumns } = useRegisterColumns(
    accountId ?? 'all-accounts',
  );
  const [managingColumns, setManagingColumns] = useState(false);
  const [widths, setWidths] = useLocalState<
    Partial<Record<ResizableColumn, number>>
  >('register-column-widths', {});
  const layout = registerLayout({
    entries: columnEntries,
    showAccount,
    canShowBalance,
    widths,
  });
  const columns = layout.template;
  const showBalance = layout.isShown('balance');

  const grouped = useMemo(() => data?.transactions ?? [], [data]);
  const flat = useMemo(() => data?.flat ?? [], [data]);
  const byId = useMemo(
    () => new Map(grouped.map(tx => [tx.id, tx])),
    [grouped],
  );

  const splitExpanded = (id: string) =>
    !!view.collapseSplits === toggledSplits.has(id);
  const items: ListItem[] = [];
  if (adding) items.push({ kind: 'new', key: 'new', draft: adding });
  for (const tx of grouped) {
    items.push({
      kind: 'tx',
      key: tx.id,
      tx,
      child: false,
      draft: draftFrom(tx, { account: tx.account }),
    });
    if (tx.is_parent && editingId !== tx.id && splitExpanded(tx.id)) {
      for (const sub of tx.subtransactions ?? []) {
        items.push({
          kind: 'tx',
          key: sub.id,
          tx: sub,
          child: true,
          draft: draftFrom(sub, { account: sub.account }),
        });
      }
    }
  }

  const selectedTxs = [...selected]
    .map(id => byId.get(id))
    .filter((x): x is TransactionEntity => !!x);
  const selectedTotal = selectedTxs.length
    ? selectedTxs.reduce((s, x) => s + x.amount, 0)
    : null;

  const onSelect = (id: string, e: MouseEvent) => {
    setEditingId(null);
    setSelected(prev => {
      if (e.shiftKey && anchor) {
        const ids = grouped.map(x => x.id);
        const [a, b] = [ids.indexOf(anchor), ids.indexOf(id)].sort(
          (x, y) => x - y,
        );
        return new Set([...prev, ...ids.slice(a, b + 1)]);
      }
      if (e.metaKey || e.ctrlKey) {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }
      return new Set([id]);
    });
    setAnchor(id);
    setFocusedId(id);
  };

  const saveDraft = async (d: EditorDraft, addAnother: boolean) => {
    const amount = amountOf(d);
    const subtransactions = d.splits.map(s => ({
      id: s.id,
      amount: amountOf(s),
      category: s.category ?? undefined,
      notes: s.notes,
      payee: d.payee ?? undefined,
    }));
    if (!d.id) {
      if (!d.account) return;
      await actions.add.mutateAsync({
        transaction: {
          account: d.account,
          date: d.date,
          payee: d.payee ?? undefined,
          category: d.splits.length ? undefined : (d.category ?? undefined),
          notes: d.notes,
          amount,
          cleared: d.cleared,
        },
        subtransactions: d.splits.length ? subtransactions : undefined,
      });
      setAdding(addAnother ? draftFrom(null, { account: d.account }) : null);
      return;
    }
    const original = byId.get(d.id);
    if (!original) return;
    const movedAccount = !!d.account && d.account !== original.account;
    const changed = {
      ...original,
      date: d.date,
      account: d.account ?? original.account,
      payee: d.payee,
      category: d.splits.length ? null : d.category,
      notes: d.notes,
      amount,
      cleared: d.cleared,
      // Moving to another account unlocks it (desktop).
      ...(movedAccount ? { reconciled: false } : {}),
      ...(d.splits.length
        ? {
            subtransactions: subtransactions.map(
              (s, i) =>
                ({
                  ...(original.subtransactions?.find(o => o.id === s.id) ?? {}),
                  ...s,
                  id: s.id ?? `${original.id}/new-${i}`,
                }) as TransactionEntity,
            ),
          }
        : {}),
    } as TransactionEntity;
    const commit = async () => {
      await actions.save.mutateAsync({ all: flat, changed });
      setEditingId(null);
      if (d.date !== original.date && String(syncTransferDate) === 'true') {
        await syncTransferDates(original, d.date);
      }
    };
    // Changes that can unbalance a reconciliation ask first (desktop).
    const touchesBalance =
      amount !== original.amount ||
      (d.payee ?? null) !== (original.payee ?? null) ||
      movedAccount ||
      d.date !== original.date;
    if (touchesBalance && original.reconciled) {
      batch.setConfirm({ reason: 'editReconciled', onConfirm: commit });
      return;
    }
    if (touchesBalance && original.transfer_id) {
      const twins = await runQuery<Array<{ id: string }>>(
        q('transactions')
          .filter({ id: original.transfer_id, reconciled: true })
          .select('id'),
      );
      if (twins.length) {
        batch.setConfirm({
          reason: 'batchEditWithReconciledTransfer',
          onConfirm: commit,
        });
        return;
      }
    }
    await commit();
  };

  /** Desktop's `sync-transfer-date`: move the other leg(s) of a transfer too. */
  const syncTransferDates = async (tx: TransactionEntity, date: string) => {
    const transferIds = [
      tx.transfer_id,
      ...(tx.subtransactions ?? []).map(s => s.transfer_id),
    ].filter((id): id is string => !!id);
    if (!transferIds.length) return;
    const legs = await runQuery<
      Array<{ id: string; is_child: boolean; parent_id: string | null }>
    >(
      q('transactions')
        .filter({ id: { $oneof: transferIds } })
        .select(['id', 'is_child', 'parent_id']),
    );
    await send('transactions-batch-update', {
      updated: [
        ...transferIds.map(id => ({ id, date })),
        ...legs
          .filter(l => l.is_child && l.parent_id)
          .map(l => ({ id: l.parent_id as string, date })),
      ],
      runTransfers: false,
    } as never);
    await queryClient.invalidateQueries({ queryKey: ['transactions'] });
  };

  const toggleCleared = (tx: TransactionEntity) => {
    const target = tx.is_child ? byId.get(tx.parent_id ?? '') : tx;
    if (!target) return;
    if (target.reconciled) {
      batch.setConfirm({
        reason: 'unlockReconciled',
        onConfirm: () =>
          void actions.update.mutateAsync([
            { id: target.id, reconciled: false },
          ]),
      });
      return;
    }
    void actions.save.mutateAsync({
      all: flat,
      changed: { ...target, cleared: !target.cleared },
    });
  };

  const bulkApply = (field: BulkField, value: BatchValue, mode: NotesMode) => {
    // Splits keep their own categories; only plain transactions are categorized.
    const ids = [...selected].filter(
      id => field !== 'category' || !byId.get(id)?.is_parent,
    );
    void batch.guardedEdit(field, ids, value, mode, () =>
      toast(t('Updated {{count}} transactions', { count: ids.length }), {
        tone: 'success',
      }),
    );
  };

  const deleteIds = (ids: string[]) =>
    void batch.guard(ids, 'delete', () => {
      void actions.remove
        .mutateAsync({ all: flat, ids })
        .then(() => setSelected(new Set()));
    });

  // Selection actions (desktop's SelectedTransactionsButton), shared by the
  // floating bar and the single-key shortcuts.
  const [selA, selB] = selectedTxs;
  const canMerge =
    selectedTxs.length === 2 &&
    selected.size === 2 &&
    validForMerge(selA, selB);
  const canTransfer =
    selectedTxs.length === 2 &&
    selected.size === 2 &&
    validForTransfer(selA, selB);
  const allLinked =
    selectedTxs.length > 0 && selectedTxs.every(x => !!x.schedule);
  const sel = {
    show: () => {
      setShownIds([...selected]);
      setSelected(new Set());
    },
    duplicate: () =>
      void actions.duplicate
        .mutateAsync(selectedTxs)
        .then(() => setSelected(new Set())),
    remove: () => deleteIds([...selected]),
    toggleCleared: () => void batch.edit('cleared', [...selected], null),
    merge: canMerge
      ? async () => {
          await send(
            'transactions-merge',
            selectedTxs.map(x => ({ id: x.id })) as never,
          );
          await queryClient.invalidateQueries({ queryKey: ['transactions'] });
          setSelected(new Set());
        }
      : undefined,
    makeTransfer: canTransfer
      ? () =>
          void batch.guard([...selected], 'edit', () => {
            void actions.makeTransfer
              .mutateAsync([...selected])
              .then(() => setSelected(new Set()));
          })
      : undefined,
    viewSchedule: () => {
      const id = selectedTxs.find(x => x.schedule)?.schedule;
      const s = scheduleData?.schedules.find(x => x.id === id);
      if (s) setViewSchedule(s);
    },
    schedule: () => (allLinked ? sel.viewSchedule() : setLinking(true)),
  };

  const onExport = async () => {
    const csv = (await send('transactions-export-query', {
      query: registerQuery(options).serialize(),
    })) as string;
    await globalThis.Actual.saveFile(
      csv,
      `${account?.name ?? t('All accounts')}.csv`,
      t('Export transactions'),
    );
  };

  const canImport = !!account && !account.closed;
  // Bank sync: this account, or every linked account of a virtual view (desktop).
  const sync = useSyncAccounts();
  const syncTargets = accountsToSync(accounts, accountId);
  const syncNow = syncTargets.length
    ? () => {
        if (!sync.isPending) sync.mutate(syncTargets);
      }
    : null;
  const addTransaction = () => {
    setEditingId(null);
    setAdding(
      draftFrom(null, {
        account:
          accountId ??
          accounts.find(a => !a.closed && !a.offbudget)?.id ??
          null,
      }),
    );
  };

  // Keyboard (desktop's account hotkeys): T add, Ctrl/Cmd+F search, Ctrl/Cmd+I
  // import, Ctrl/Cmd+B bank sync, F filter, J/K ↑/↓ move, Space / Shift+Space
  // select, Enter edit, Delete, Esc, Ctrl/Cmd+A and the selection letters.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const overlay = document.querySelector('[role="dialog"], [role="menu"]');
      if (mod && !e.altKey && !e.shiftKey && key === 'f' && !overlay) {
        // Pressing it again while in search falls through to the browser's find.
        if (searchRef.current && document.activeElement !== searchRef.current) {
          e.preventDefault();
          searchRef.current.focus();
        } else {
          searchRef.current?.blur();
        }
        return;
      }
      // Row checkboxes keep focus after selecting; they shouldn't swallow hotkeys.
      const isCheckbox =
        el instanceof HTMLInputElement && el.type === 'checkbox';
      if (
        (/input|textarea|select/i.test(el.tagName) && !isCheckbox) ||
        el.isContentEditable
      ) {
        return;
      }
      if (mod && !e.altKey && !e.shiftKey && (key === 'i' || key === 'b')) {
        if (overlay) return;
        const run =
          key === 'i' ? (canImport ? () => setImporting(true) : null) : syncNow;
        if (run) {
          e.preventDefault();
          run();
        }
        return;
      }
      const ids = grouped.map(x => x.id);
      const navigating = !mod && !e.altKey && !overlay && !editingId && !adding;
      if (
        navigating &&
        (key === 'j' ||
          key === 'k' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowUp')
      ) {
        if (e.shiftKey) return;
        e.preventDefault();
        const down = key === 'j' || e.key === 'ArrowDown';
        setFocusedId(moveFocus(ids, focusedId, down ? 1 : -1));
        return;
      }
      if (navigating && e.key === ' ' && focusedId && ids.includes(focusedId)) {
        e.preventDefault();
        setSelected(prev =>
          e.shiftKey
            ? toggleRange(ids, prev, anchor, focusedId)
            : toggleSelection(prev, focusedId),
        );
        setAnchor(focusedId);
        return;
      }
      if (navigating && e.key === 'Enter' && focusedId && !e.shiftKey) {
        if (!ids.includes(focusedId)) return;
        e.preventDefault();
        setEditingId(focusedId);
        return;
      }
      if (key === 't' && !mod) {
        e.preventDefault();
        addTransaction();
      } else if (e.key === 'Escape' && !overlay) {
        if (editingId) setEditingId(null);
        else setSelected(new Set());
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selected.size
      ) {
        e.preventDefault();
        sel.remove();
      } else if (
        selected.size &&
        !mod &&
        !e.altKey &&
        !document.querySelector('[role="dialog"]')
      ) {
        // Desktop's selection hotkeys.
        const keys: Record<string, (() => void) | undefined> = {
          f: sel.show,
          u: sel.duplicate,
          d: sel.remove,
          e: () => setBulkField('date'),
          a: () => setBulkField('account'),
          p: () => setBulkField('payee'),
          n: () => setBulkField('notes'),
          c: () => setBulkField('category'),
          l: sel.toggleCleared,
          s: sel.schedule,
          m: canMerge ? undefined : () => setBulkField('amount'),
          g: sel.merge,
          r: sel.makeTransfer,
        };
        const run = keys[key];
        if (run) {
          e.preventDefault();
          run();
        }
      } else if (key === 'f' && !mod && !e.altKey && !overlay) {
        // F with nothing selected opens the filter menu (desktop).
        const trigger = filterRef.current?.querySelector<HTMLElement>(
          '[data-filter-trigger]',
        );
        if (trigger) {
          e.preventDefault();
          trigger.click();
        }
      } else if (mod && key === 'a') {
        e.preventDefault();
        setSelected(new Set(ids));
      }
    };
    // Capture phase: see open dialogs/menus before Escape closes them.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const virtualTitles: Record<string, string> = {
    onbudget: t('On budget accounts'),
    offbudget: t('Off budget accounts'),
    uncategorized: t('Uncategorized'),
  };
  const title = account
    ? account.closed
      ? t('Closed: {{name}}', { name: account.name })
      : account.name
    : accountId
      ? (virtualTitles[accountId] ?? t('All accounts'))
      : t('All accounts');
  return (
    <div className="relative flex h-full flex-col" data-register>
      <style>{layout.css}</style>
      <AccountHeader
        title={title}
        account={account}
        onTitleClick={account ? () => setRenaming(true) : undefined}
        actions={
          account && (
            <>
              <RenameAccountPopover
                account={account}
                opened={renaming}
                onChange={setRenaming}
              >
                <span />
              </RenameAccountPopover>
              <AccountMenu
                account={account}
                onRename={() => setRenaming(true)}
                onNotes={() => setNotesOpen(true)}
                onExport={() => void onExport()}
                onImport={() => setImporting(true)}
                onGroup={() => setGrouping(true)}
                chartShown={chartPref === 'true'}
                onToggleChart={() =>
                  setChartPref(
                    (chartPref === 'true' ? 'false' : 'true') as never,
                  )
                }
                onBankSync={async () => {
                  if (!account.account_sync_source) {
                    return void navigate({ to: '/bank-sync' });
                  }
                  if (
                    !window.confirm(
                      t(
                        'Unlink "{{name}}" from bank sync? Existing transactions stay.',
                        { name: account.name },
                      ),
                    )
                  ) {
                    return;
                  }
                  await send('account-unlink', { id: account.id });
                  await queryClient.invalidateQueries();
                }}
                onClose={() => setClosing(true)}
                onReopen={async () => {
                  await send('account-reopen', { id: account.id });
                  await queryClient.invalidateQueries({
                    queryKey: ['accounts'],
                  });
                }}
              />
              {!account.closed && (
                <ReconcilePopover
                  cleared={totals?.cleared ?? 0}
                  syncedBalance={account.balance_current}
                  onReconcile={target => setReconcileTarget(target)}
                />
              )}
            </>
          )
        }
      />
      {account && chartPref === 'true' && (
        <BalanceHistory accountId={account.id} />
      )}
      <BalanceStrip
        cleared={totals?.cleared ?? 0}
        uncleared={totals?.uncleared ?? 0}
        balance={totals?.balance ?? 0}
        selectedTotal={selectedTotal}
        selectedCount={selected.size}
        filteredTotal={filtering ? (filteredTotal ?? null) : null}
      />
      {account && reconcileTarget != null && (
        <ReconcileBanner
          cleared={totals?.cleared ?? 0}
          target={reconcileTarget}
          onCancel={() => setReconcileTarget(null)}
          onCreateAdjustment={async diff => {
            await createReconciliationTransaction(account.id, diff);
            await queryClient.invalidateQueries({ queryKey: ['transactions'] });
          }}
          onDone={async () => {
            if (await finishReconciliation(account, reconcileTarget)) {
              toast(t('Account reconciled'), { tone: 'success' });
              await queryClient.invalidateQueries({
                queryKey: ['transactions'],
              });
              await queryClient.invalidateQueries({ queryKey: ['accounts'] });
            }
            setReconcileTarget(null);
          }}
        />
      )}
      <RegisterToolbar
        canAdd={!account?.closed && accounts.some(a => !a.closed)}
        onAdd={addTransaction}
        onImport={
          account && !account.closed ? () => setImporting(true) : undefined
        }
        onSync={syncNow ?? undefined}
        syncing={sync.isPending}
        searchRef={searchRef}
        filterButton={
          <span ref={filterRef} className="flex flex-wrap items-center gap-1">
            {shownIds && (
              <button
                type="button"
                onClick={() => setShownIds(null)}
                aria-label={t('Stop showing selected transactions')}
                className="h-7 rounded-lg bg-primary-soft px-2 text-[12px] font-semibold text-primary hover:bg-primary-soft-hover"
              >
                {t('Selected transactions ({{count}}) ×', {
                  count: shownIds.length,
                })}
              </button>
            )}
            {(needsCategory || (uncategorizedCount ?? 0) > 0) &&
              scope !== 'uncategorized' && (
                <button
                  type="button"
                  aria-pressed={needsCategory}
                  onClick={() => setNeedsCategory(v => !v)}
                  className={cn(
                    'h-7 rounded-lg px-2 text-[12px] font-semibold',
                    needsCategory
                      ? 'bg-primary text-white'
                      : 'bg-underfunded-bg text-underfunded-ink hover:brightness-95',
                  )}
                >
                  {needsCategory
                    ? t('Needs category ×')
                    : t('Needs category ({{count}})', {
                        count: uncategorizedCount ?? 0,
                      })}
                </button>
              )}
            <FilterBar
              conditions={conditions}
              conditionsOp={conditionsOp}
              onChange={(c, op) => {
                setConditions(c);
                setConditionsOp(op);
              }}
            />
            {sort && (
              <button
                type="button"
                onClick={() => setSort(null)}
                className="h-7 rounded-lg bg-primary-soft px-2 text-[12px] font-semibold text-primary hover:bg-primary-soft-hover"
              >
                <Trans>Remove all sorting</Trans>
              </button>
            )}
            <SavedFiltersMenu
              conditions={conditions}
              conditionsOp={conditionsOp}
              current={savedFilter}
              onApply={f => {
                setSavedFilter(f);
                setConditions(f?.conditions ?? []);
                setConditionsOp(f?.conditionsOp ?? 'and');
              }}
            />
          </span>
        }
        search={search}
        onSearch={setSearch}
        view={view}
        onView={v => {
          if (!!v.collapseSplits !== !!view.collapseSplits) {
            setToggledSplits(new Set());
          }
          setView(v);
        }}
        canShowBalance={canShowBalance}
        balanceShown={showBalance}
        onBalance={show =>
          saveColumns(
            columnEntries.map(e =>
              e.id === 'balance' ? { ...e, hidden: !show } : e,
            ),
            false,
          )
        }
        onManageColumns={() => setManagingColumns(true)}
        placeholder={t('Search {{name}}', { name: title })}
      />
      <div
        className="sticky top-0 z-10 grid h-9 shrink-0 items-center border-b border-line bg-canvas text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase"
        style={{ gridTemplateColumns: columns }}
        role="row"
      >
        <div className="flex justify-center">
          <input
            type="checkbox"
            aria-label={t('Select all')}
            checked={grouped.length > 0 && selected.size === grouped.length}
            onChange={e =>
              setSelected(
                e.target.checked ? new Set(grouped.map(x => x.id)) : new Set(),
              )
            }
            className="size-3.5 accent-[var(--color-primary)]"
          />
        </div>
        <div data-col="date" className="pl-1">
          <SortHeader field="date" sort={sort} onSort={setSort}>
            <Trans>Date</Trans>
          </SortHeader>
        </div>
        {showAccount && (
          <div data-col="account">
            <SortHeader field="account" sort={sort} onSort={setSort}>
              <Trans>Account</Trans>
            </SortHeader>
          </div>
        )}
        <div data-col="payee" className="relative">
          <SortHeader field="payee" sort={sort} onSort={setSort}>
            <Trans>Payee</Trans>
          </SortHeader>
          <ColumnResizer
            onResize={w => setWidths({ ...widths, payee: w })}
            onReset={() => setWidths({ ...widths, payee: undefined })}
          />
        </div>
        <div data-col="group" className="truncate pr-2">
          <Trans>Category group</Trans>
        </div>
        <div data-col="category" className="relative">
          <SortHeader field="category" sort={sort} onSort={setSort}>
            <Trans>Category</Trans>
          </SortHeader>
          <ColumnResizer
            onResize={w => setWidths({ ...widths, category: w })}
            onReset={() => setWidths({ ...widths, category: undefined })}
          />
        </div>
        <div data-col="notes" className="relative">
          <SortHeader field="notes" sort={sort} onSort={setSort}>
            <Trans>Notes</Trans>
          </SortHeader>
          <ColumnResizer
            onResize={w => setWidths({ ...widths, notes: w })}
            onReset={() => setWidths({ ...widths, notes: undefined })}
          />
        </div>
        <div data-col="payment" className="flex justify-end pr-3">
          <SortHeader field="payment" sort={sort} onSort={setSort}>
            <Trans>Payment</Trans>
          </SortHeader>
        </div>
        <div data-col="deposit" className="flex justify-end pr-3">
          <SortHeader field="deposit" sort={sort} onSort={setSort}>
            <Trans>Deposit</Trans>
          </SortHeader>
        </div>
        {showBalance && (
          <div data-col="balance" className="pr-3 text-right">
            <Trans>Balance</Trans>
          </div>
        )}
        <div data-col="cleared" className="text-center">
          c
        </div>
      </div>
      {!debounced && !conditions.length && (
        <ScheduledPreview
          accountId={accountId}
          accounts={accounts}
          lookups={lookups}
        />
      )}
      <TransactionList
        items={items}
        // Drag-to-reorder within a day: one account, date order, unfiltered (desktop).
        onReorder={
          canShowBalance
            ? async (id, targetId, pos) => {
                const rows = items.flatMap(i =>
                  i.kind === 'tx' && !i.preview ? [i.tx] : [],
                );
                const move = reorderTarget(rows, id, targetId, pos);
                const tx = rows.find(r => r.id === id);
                if (!move || !tx) return;
                await send('transaction-move', {
                  id,
                  accountId: tx.account,
                  targetId: move.targetId,
                });
                await queryClient.invalidateQueries({
                  queryKey: ['transactions'],
                });
              }
            : undefined
        }
        columns={columns}
        showAccount={showAccount}
        showBalance={showBalance}
        balances={data?.balanceById ?? null}
        lookups={lookups}
        selected={selected}
        focusedId={focusedId}
        editingId={editingId}
        onSelect={onSelect}
        onEdit={id => {
          setAdding(null);
          setFocusCategoryId(null);
          setEditingId(id);
        }}
        onCategorize={id => {
          setAdding(null);
          setFocusCategoryId(id);
          setEditingId(id);
        }}
        focusCategoryId={focusCategoryId}
        onFilter={filterBy}
        onCancelEdit={() => {
          setEditingId(null);
          setAdding(null);
        }}
        onSaveEdit={(d, again) => void saveDraft(d, again)}
        onToggleCleared={toggleCleared}
        onTagClick={tag =>
          // Desktop's onNotesTagClick: add a "notes has tag" filter.
          setConditions(prev =>
            prev.some(
              c => c.field === 'notes' && c.op === 'hasTags' && c.value === tag,
            )
              ? prev
              : [
                  ...prev,
                  {
                    field: 'notes',
                    op: 'hasTags',
                    value: tag,
                    type: 'string',
                  } as RuleConditionEntity,
                ],
          )
        }
        onMakeSchedule={draft => {
          setAdding(null);
          setScheduleDraft(draft);
        }}
        onRowContextMenu={(id, e) =>
          setMenu({ id, x: e.clientX, y: e.clientY })
        }
        expandedSplits={splitExpanded}
        onToggleSplit={id =>
          setToggledSplits(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
          })
        }
        onReachEnd={() => {
          if (
            data &&
            grouped.length < data.totalCount &&
            grouped.length >= limit
          ) {
            setLimit(l => l + PAGE);
          }
        }}
        emptyText={
          conditions.length > 0 || shownIds || !view.showReconciled
            ? t('No transactions match these filters')
            : debounced
              ? t('No transactions match your search.')
              : t('No transactions yet. Add one or import a file.')
        }
      />
      {selected.size > 0 && (
        <BulkActionBar
          count={selected.size}
          allCleared={selectedTxs.every(x => x.cleared)}
          onClear={() => setSelected(new Set())}
          onToggleCleared={sel.toggleCleared}
          onEdit={setBulkField}
          onDuplicate={sel.duplicate}
          onDelete={sel.remove}
          onRunRules={async () => {
            const ruled = await Promise.all(
              selectedTxs.map(transaction =>
                send('rules-run', { transaction }),
              ),
            );
            await send('transactions-batch-update', { updated: ruled });
            await queryClient.invalidateQueries({ queryKey: ['transactions'] });
            toast(t('Rules applied'), { tone: 'success' });
          }}
          onMakeTransfer={sel.makeTransfer}
          onUnsplit={
            selectedTxs.length > 0 &&
            selectedTxs.every(x => (x.is_parent || x.is_child) && !x.reconciled)
              ? () =>
                  void actions.unsplit
                    .mutateAsync([...selected])
                    .then(() => setSelected(new Set()))
              : undefined
          }
          onMerge={sel.merge}
          onShow={sel.show}
          onCreateRule={async () => {
            const rule = await batch.ruleFrom([...selected]);
            if (rule) setRuleDefaults(rule);
          }}
          onMakeSplit={
            canMakeSplit(selectedTxs)
              ? () =>
                  void batch
                    .makeSplit([...selected])
                    .then(() => setSelected(new Set()))
              : undefined
          }
          onViewSchedule={allLinked ? sel.viewSchedule : undefined}
          onUnlinkSchedule={
            allLinked
              ? () => void batch.unlinkSchedule([...selected])
              : undefined
          }
          onLinkSchedule={allLinked ? undefined : () => setLinking(true)}
        />
      )}
      <BulkEditDialog
        field={bulkField}
        count={selected.size}
        onClose={() => setBulkField(null)}
        onApply={bulkApply}
      />
      <ReconciledConfirmDialog
        confirm={batch.confirm}
        onClose={batch.closeConfirm}
      />
      {linking && (
        <ScheduleLinkDialog
          count={selected.size}
          initialFilter={account?.name ?? ''}
          lookups={lookups}
          onClose={() => setLinking(false)}
          onCreateNew={() => {
            const ids = [...selected];
            const first = data?.transactions.find(x => x.id === ids[0]);
            setLinking(false);
            if (!first) return;
            setScheduleLinkIds(ids);
            setScheduleDraft(draftFrom(first, { account: first.account }));
          }}
          onLink={scheduleId => {
            setLinking(false);
            void batch.linkSchedule([...selected], scheduleId).then(() =>
              toast(
                t('Linked {{count}} transactions', {
                  count: selected.size,
                }),
                { tone: 'success' },
              ),
            );
          }}
        />
      )}
      <ScheduleEditorDialog
        schedule={viewSchedule}
        opened={!!viewSchedule}
        onClose={() => setViewSchedule(null)}
      />
      {account && (
        <>
          <AccountNotesDialog
            id={`account-${account.id}`}
            opened={notesOpen}
            onClose={() => setNotesOpen(false)}
          />
          <CloseAccountDialog
            account={account}
            balance={totals?.balance ?? 0}
            opened={closing}
            onClose={() => setClosing(false)}
          />
          <ImportDialog
            account={account}
            opened={importing}
            onClose={() => setImporting(false)}
          />
          {grouping && (
            <AccountGroupDialog
              account={account}
              onClose={() => setGrouping(false)}
            />
          )}
        </>
      )}
      {menu &&
        (() => {
          const tx = flat.find(x => x.id === menu.id);
          if (!tx) return null;
          const target = tx.is_child ? (tx.parent_id ?? tx.id) : tx.id;
          const transferAcct = tx.payee
            ? lookups.payees.get(tx.payee)?.transfer_acct
            : null;
          return (
            <ContextMenu
              x={menu.x}
              y={menu.y}
              onClose={() => setMenu(null)}
              items={[
                ...(tx.payee
                  ? [
                      {
                        label: t('Filter by payee "{{name}}"', {
                          name: lookups.payees.get(tx.payee)?.name ?? '',
                        }),
                        onClick: () => filterBy('payee', tx.payee as string),
                      },
                      {
                        label: t('Exclude payee "{{name}}"', {
                          name: lookups.payees.get(tx.payee)?.name ?? '',
                        }),
                        onClick: () =>
                          filterBy('payee', tx.payee as string, true),
                      },
                    ]
                  : []),
                ...(tx.category
                  ? [
                      {
                        label: t('Filter by category "{{name}}"', {
                          name: lookups.categories.get(tx.category)?.name ?? '',
                        }),
                        onClick: () =>
                          filterBy('category', tx.category as string),
                      },
                    ]
                  : []),
                {
                  label: t('Duplicate'),
                  onClick: () =>
                    void actions.duplicate.mutateAsync(
                      flat.filter(
                        x => x.id === target || x.parent_id === target,
                      ),
                    ),
                },
                {
                  label: t('Create rule'),
                  onClick: () =>
                    setRuleDefaults({
                      stage: null,
                      conditionsOp: 'and',
                      conditions: tx.payee
                        ? ([
                            {
                              field: 'payee',
                              op: 'is',
                              value: tx.payee,
                              type: 'id',
                            },
                          ] as never)
                        : [],
                      actions: tx.category
                        ? ([
                            {
                              op: 'set',
                              field: 'category',
                              value: tx.category,
                              type: 'id',
                            },
                          ] as never)
                        : [],
                    }),
                },
                {
                  label: t('Unsplit transaction'),
                  hidden: !(tx.is_parent || tx.is_child) || !!tx.reconciled,
                  onClick: () => void actions.unsplit.mutateAsync([tx.id]),
                },
                {
                  label: t('See transfer account'),
                  hidden: !transferAcct,
                  onClick: () =>
                    void navigate({
                      to: '/accounts/$accountId',
                      params: { accountId: transferAcct ?? '' },
                    }),
                },
                {
                  label: t('View schedule'),
                  hidden: !tx.schedule,
                  onClick: () => {
                    const s = scheduleData?.schedules.find(
                      x => x.id === tx.schedule,
                    );
                    if (s) setViewSchedule(s);
                    else void navigate({ to: '/schedules' });
                  },
                },
                {
                  label: t('Delete'),
                  danger: true,
                  onClick: () => deleteIds([target]),
                },
              ]}
            />
          );
        })()}
      <ScheduleEditorDialog
        schedule={null}
        opened={!!scheduleDraft}
        onClose={() => {
          setScheduleDraft(null);
          setScheduleLinkIds([]);
        }}
        linkTransactionIds={scheduleLinkIds}
        initial={
          scheduleDraft
            ? {
                payee: scheduleDraft.payee,
                account: scheduleDraft.account,
                amount: amountOf(scheduleDraft),
                date: scheduleDraft.date,
              }
            : undefined
        }
      />
      <RuleEditorDialog
        rule={null}
        opened={!!ruleDefaults}
        defaults={ruleDefaults ?? undefined}
        onClose={() => setRuleDefaults(null)}
      />
      {managingColumns && (
        <ManageColumnsDialog
          opened
          onClose={() => setManagingColumns(false)}
          entries={columnEntries}
          onSave={saveColumns}
          showAccount={showAccount}
        />
      )}
    </div>
  );
}
