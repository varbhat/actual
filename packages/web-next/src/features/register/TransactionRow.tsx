import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

// Read-only register row. Click = select, second click = edit (YNAB).
import type { TransactionEntity } from '@actual-app/core/types/models';
import {
  ArrowLeftRight,
  CalendarClock,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

import { cn } from '#components/ui/cn';
import { NotesWithTags } from '#components/ui/NotesWithTags';
import { formatMoney } from '#lib/format';

import { CellFilterButton } from './CellFilterButton';
import { ClearedToggle } from './ClearedToggle';
import { categoryLabel, splitAmountLeft } from './rowFlags';
import type { Lookups } from './useLookups';

export function TransactionRow({
  transaction: t,
  lookups,
  columns,
  showAccount,
  balance,
  selected,
  focused,
  onSelect,
  onEdit,
  onCategorize,
  onFilter,
  onToggleCleared,
  onTagClick,
  onContextMenu,
  isChild,
  isPreview,
  dateText,
  splitExpanded,
  onToggleSplit,
}: {
  transaction: TransactionEntity;
  lookups: Lookups;
  columns: string;
  showAccount: boolean;
  balance?: number | null;
  selected: boolean;
  /** Keyboard focus (J/K, ↑/↓). */
  focused?: boolean;
  onSelect: (e: MouseEvent) => void;
  onEdit: () => void;
  /** "Categorize" pill: edit with the category picker focused. */
  onCategorize?: () => void;
  /** Cell "filter by this value" (exclude = Alt-click). */
  onFilter?: (
    field: 'payee' | 'category' | 'account',
    value: string,
    exclude: boolean,
  ) => void;
  onToggleCleared: () => void;
  /** Clicking a #tag pill in notes (adds a notes-has-tag filter). */
  onTagClick?: (tag: string) => void;
  onContextMenu?: (e: MouseEvent) => void;
  isChild?: boolean;
  isPreview?: boolean;
  dateText: string;
  /** Split parents: whether the child rows are shown, and the toggle. */
  splitExpanded?: boolean;
  onToggleSplit?: () => void;
}) {
  const { t: tr } = useTranslation();
  const payee = t.payee ? lookups.payees.get(t.payee) : null;
  const transferAccount = payee?.transfer_acct
    ? lookups.accounts.get(payee.transfer_acct)
    : null;
  const category = t.category ? lookups.categories.get(t.category) : null;
  const account = lookups.accounts.get(t.account);
  const label = categoryLabel({ tx: t, account, transferAccount, isChild });
  const needsCategory = label.kind === 'needsCategory';
  const categoryText = {
    split: tr('Split'),
    offBudget: tr('Off budget'),
    transfer: tr('Transfer'),
    needsRepair: tr('Needs Repair'),
    startingBalance: tr('Starting balance'),
    category: category?.name ?? '',
    needsCategory: '',
    none: '',
  }[label.kind];
  // Saved splits that don't add up (desktop's "Amount left" error).
  const amountLeft = isChild || isPreview ? null : splitAmountLeft(t);
  return (
    <div
      role="row"
      aria-selected={selected}
      aria-current={focused || undefined}
      onContextMenu={onContextMenu}
      onClick={e =>
        selected && !e.shiftKey && !e.metaKey && !e.ctrlKey
          ? onEdit()
          : onSelect(e)
      }
      style={{ gridTemplateColumns: columns }}
      className={cn(
        'group/row grid h-10 cursor-default items-center border-b border-line text-[13px] select-none',
        selected ? 'bg-row-selected' : 'hover:bg-surface/70',
        focused && 'shadow-[inset_3px_0_0_var(--color-primary)]',
        isChild && 'h-9 text-[12px] text-ink-muted',
        isPreview && 'bg-band italic text-ink-muted',
      )}
    >
      <div role="cell" className="flex justify-center">
        {!isChild && (
          <input
            type="checkbox"
            aria-label={tr('Select transaction')}
            checked={selected}
            onClick={e => e.stopPropagation()}
            onChange={() =>
              onSelect({ shiftKey: false, metaKey: true } as MouseEvent)
            }
            className="size-3.5 accent-[var(--color-primary)]"
          />
        )}
      </div>
      <div
        role="cell"
        data-col="date"
        className="flex items-center gap-1 truncate pl-1 tabular-nums"
      >
        {isPreview && <CalendarClock className="size-3.5 shrink-0" />}
        {isChild ? '' : dateText}
      </div>
      {showAccount && (
        <div
          role="cell"
          data-col="account"
          className="flex min-w-0 items-center gap-1 pr-2"
        >
          <span className="truncate">{isChild ? '' : account?.name}</span>
          {!isChild && account && onFilter && (
            <CellFilterButton
              name={account.name}
              onFilter={ex => onFilter('account', account.id, ex)}
            />
          )}
        </div>
      )}
      <div
        role="cell"
        data-col="payee"
        className={cn(
          'flex min-w-0 items-center gap-1.5 pr-2',
          isChild && 'pl-4',
        )}
      >
        {onToggleSplit && (
          <button
            type="button"
            aria-expanded={!!splitExpanded}
            aria-label={
              splitExpanded ? tr('Collapse split') : tr('Expand split')
            }
            onClick={e => {
              e.stopPropagation();
              onToggleSplit();
            }}
            className="-ml-1 shrink-0 rounded p-0.5 text-ink-muted hover:bg-surface-2 hover:text-ink"
          >
            {splitExpanded ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
          </button>
        )}
        <span className="truncate">
          {transferAccount
            ? transferAccount.name
            : (payee?.name ?? (t.imported_payee || ''))}
        </span>
        {transferAccount && (
          <ArrowLeftRight
            aria-label={tr('Transfer')}
            className="size-3.5 shrink-0 text-ink-faint"
          />
        )}
        {t.payee && onFilter && !isPreview && (
          <CellFilterButton
            name={transferAccount?.name ?? payee?.name ?? ''}
            onFilter={ex => onFilter('payee', t.payee as string, ex)}
          />
        )}
      </div>
      <div
        role="cell"
        data-col="group"
        className="min-w-0 truncate pr-2 text-ink-muted"
      >
        {category ? lookups.groups.get(category.group)?.name : ''}
      </div>
      <div
        role="cell"
        data-col="category"
        className="flex min-w-0 items-center gap-1 pr-2"
      >
        {needsCategory ? (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              (onCategorize ?? onEdit)();
            }}
            className="rounded-full bg-underfunded-bg px-2 py-0.5 text-[12px] font-semibold text-underfunded-ink hover:brightness-95"
          >
            {tr('Categorize')}
          </button>
        ) : (
          <span
            className={cn(
              'inline-flex min-w-0 items-center gap-2',
              (t.is_parent ||
                label.kind === 'offBudget' ||
                label.kind === 'transfer') &&
                'text-ink-muted',
              (label.kind === 'offBudget' || label.kind === 'transfer') &&
                'italic',
              label.kind === 'needsRepair' && 'font-semibold text-danger',
            )}
          >
            <span className="truncate">
              {/* YNAB's "Group: Category" (group muted) */}
              {category &&
                label.kind === 'category' &&
                lookups.groups.get(category.group) && (
                  <span className="text-ink-muted">
                    {lookups.groups.get(category.group)?.name}:{' '}
                  </span>
                )}
              {categoryText}
            </span>
            {amountLeft != null && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onEdit();
                }}
                title={tr('Edit the split to assign the rest')}
                className="shrink-0 rounded-full bg-danger-soft px-2 py-0.5 text-[12px] font-semibold text-danger not-italic"
              >
                {tr('Amount left:')}{' '}
                <span className="privacy-blur tabular-nums">
                  {formatMoney(amountLeft)}
                </span>
              </button>
            )}
          </span>
        )}
        {category && label.kind === 'category' && onFilter && !isPreview && (
          <CellFilterButton
            name={category.name}
            onFilter={ex => onFilter('category', category.id, ex)}
          />
        )}
      </div>
      <div
        role="cell"
        data-col="notes"
        className="min-w-0 truncate pr-2 text-ink-muted"
        title={t.notes ?? undefined}
      >
        {t.notes && (
          <NotesWithTags notes={t.notes} onTagClick={onTagClick} compact />
        )}
      </div>
      <div
        role="cell"
        data-col="payment"
        className="pr-3 text-right tabular-nums"
      >
        {t.amount < 0 && (
          <span className="privacy-blur">{formatMoney(-t.amount)}</span>
        )}
      </div>
      <div
        role="cell"
        data-col="deposit"
        className="pr-3 text-right tabular-nums"
      >
        {t.amount > 0 && (
          <span className="privacy-blur">{formatMoney(t.amount)}</span>
        )}
      </div>
      {balance !== undefined && (
        <div
          role="cell"
          data-col="balance"
          className={cn(
            'pr-3 text-right tabular-nums',
            (balance ?? 0) < 0 ? 'text-danger' : 'text-ink-muted',
          )}
        >
          {balance != null && !isChild && (
            <span className="privacy-blur">{formatMoney(balance)}</span>
          )}
        </div>
      )}
      <div role="cell" data-col="cleared" className="text-center">
        {!isChild && !isPreview && (
          <ClearedToggle
            cleared={!!t.cleared}
            reconciled={!!t.reconciled}
            onToggle={onToggleCleared}
          />
        )}
      </div>
    </div>
  );
}
