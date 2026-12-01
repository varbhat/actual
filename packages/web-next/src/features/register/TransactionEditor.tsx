import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { CirclePlus, Split } from 'lucide-react';

import { AccountPicker } from '#components/pickers/AccountPicker';
import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { PayeePicker } from '#components/pickers/PayeePicker';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { inputClass } from '#components/ui/inputClass';
import { send } from '#lib/backend';
import { formatMoney, formatMoneyForEdit } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';

import { amountOf } from './amountOf';
import type { EditorDraft } from './draft';
import { SplitLine } from './SplitLine';
import type { Lookups } from './useLookups';

export type { EditorDraft } from './draft';

export function TransactionEditor({
  initial,
  columns,
  showAccount,
  lookups,
  isNew,
  focusCategory,
  onCancel,
  onSave,
  onMakeSchedule,
}: {
  initial: EditorDraft;
  columns: string;
  showAccount: boolean;
  lookups: Lookups;
  isNew: boolean;
  /** Open with the category picker focused (row's "Categorize" pill). */
  focusCategory?: boolean;
  onCancel: () => void;
  onSave: (draft: EditorDraft, addAnother: boolean) => void;
  /** Ctrl/Cmd+Shift+Enter on a new transaction turns it into a schedule. */
  onMakeSchedule?: (draft: EditorDraft) => void;
}) {
  const { t } = useTranslation();
  const [d, setD] = useState<EditorDraft>(initial);
  const set = (patch: Partial<EditorDraft>) =>
    setD(prev => ({ ...prev, ...patch }));
  const isSplit = d.splits.length > 0;
  const total = amountOf(d);
  const remaining = total - d.splits.reduce((sum, s) => sum + amountOf(s), 0);
  const payee = d.payee ? lookups.payees.get(d.payee) : null;
  const transferAcct = payee?.transfer_acct
    ? lookups.accounts.get(payee.transfer_acct)
    : null;
  const account = d.account ? lookups.accounts.get(d.account) : null;
  // Transfers between two on-budget accounts don't take a category.
  const categoryDisabled =
    !!transferAcct && !transferAcct.offbudget && !account?.offbudget;
  const canSave = !!d.account && (!isSplit || remaining === 0);
  // Desktop's "Sync both transfer dates" (synced pref, applied on save).
  const [syncTransferDate, setSyncTransferDate] =
    useSyncedPref('sync-transfer-date');

  const submit = (addAnother: boolean) => {
    if (!canSave) return;
    onSave(d, addAnother);
  };

  const startSplit = () =>
    set({
      category: null,
      splits: [
        {
          category: d.category,
          notes: '',
          payment: d.payment,
          deposit: d.deposit,
        },
        { category: null, notes: '', payment: '', deposit: '' },
      ],
    });

  const field = cn(inputClass, 'h-8 px-2 text-[13px]');
  return (
    <div
      className="border-b border-line bg-row-selected"
      onKeyDown={e => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        } else if (
          e.key === 'Enter' &&
          !(e.target as HTMLElement).closest('[data-combobox-open]')
        ) {
          const tag = (e.target as HTMLElement).tagName;
          if (tag === 'INPUT') {
            e.preventDefault();
            if (
              (e.ctrlKey || e.metaKey) &&
              e.shiftKey &&
              isNew &&
              onMakeSchedule
            ) {
              onMakeSchedule(d);
            } else {
              submit(e.ctrlKey || e.metaKey);
            }
          }
        }
      }}
    >
      <div
        className="grid items-center gap-y-1 py-1.5"
        style={{ gridTemplateColumns: columns }}
      >
        <div />
        <div data-col="date" className="pr-1">
          <DateInput
            required
            aria-label={t('Date')}
            value={d.date}
            onChange={v => set({ date: v })}
            className={field}
          />
          {!isNew && transferAcct && d.date !== initial.date && (
            <label className="mt-1 flex items-center gap-1 text-[11px] text-ink-muted">
              <input
                type="checkbox"
                checked={String(syncTransferDate) === 'true'}
                onChange={e =>
                  setSyncTransferDate(e.target.checked ? 'true' : 'false')
                }
                className="size-3 accent-[var(--color-primary)]"
              />
              <Trans>Sync both transfer dates</Trans>
            </label>
          )}
        </div>
        {showAccount && (
          <div data-col="account" className="pr-1">
            <AccountPicker
              value={d.account}
              onChange={v => set({ account: v })}
            />
          </div>
        )}
        <div data-col="payee" className="pr-1">
          <PayeePicker
            value={d.payee}
            account={d.account}
            autoFocus={isNew}
            onChange={async v => {
              set({ payee: v });
              if (isNew && v && !d.category && !isSplit) {
                const ruled = await send('rules-run', {
                  transaction: {
                    id: 'preview',
                    account: d.account ?? '',
                    date: d.date,
                    amount: amountOf(d),
                    payee: v,
                  } as never,
                });
                if (ruled?.category) set({ category: ruled.category });
              }
            }}
          />
        </div>
        <div data-col="group" />
        <div data-col="category" className="pr-1">
          {isSplit ? (
            <div className={cn(field, 'flex items-center text-ink-muted')}>
              {t('Split (multiple categories)')}
            </div>
          ) : categoryDisabled ? (
            <div className={cn(field, 'flex items-center text-ink-muted')}>
              <Trans>Transfer</Trans>
            </div>
          ) : (
            <CategoryPicker
              value={d.category}
              onChange={v => set({ category: v })}
              autoFocus={focusCategory}
              includeIncome
              footer={
                <Button
                  size="xs"
                  className="w-full"
                  icon={<Split className="size-3.5" />}
                  onMouseDown={e => e.preventDefault()}
                  onClick={startSplit}
                >
                  <Trans>Split</Trans>
                </Button>
              }
            />
          )}
        </div>
        <div className="pr-1" data-col="notes">
          <input
            aria-label={t('Notes')}
            placeholder={t('Notes')}
            value={d.notes}
            onChange={e => set({ notes: e.target.value })}
            className={field}
          />
        </div>
        <div data-col="payment" className="pr-1">
          <input
            aria-label={t('Payment')}
            placeholder={t('Payment')}
            inputMode="decimal"
            value={d.payment}
            onChange={e =>
              set({
                payment: e.target.value,
                deposit: e.target.value ? '' : d.deposit,
              })
            }
            className={cn(field, 'text-right tabular-nums')}
          />
        </div>
        <div data-col="deposit" className="pr-1">
          <input
            aria-label={t('Deposit')}
            placeholder={t('Deposit')}
            inputMode="decimal"
            value={d.deposit}
            onChange={e =>
              set({
                deposit: e.target.value,
                payment: e.target.value ? '' : d.payment,
              })
            }
            className={cn(field, 'text-right tabular-nums')}
          />
        </div>
        <div data-col="balance" />
        <div data-col="cleared" className="text-center">
          <input
            type="checkbox"
            aria-label={t('Cleared')}
            checked={d.cleared}
            onChange={e => set({ cleared: e.target.checked })}
            className="size-3.5 accent-[#4c9a1a]"
          />
        </div>

        {d.splits.map((s, i) => (
          <SplitLine
            key={s.id ?? i}
            index={i}
            split={s}
            showAccount={showAccount}
            columns={columns}
            field={field}
            onChange={patch =>
              set({
                splits: d.splits.map((x, j) =>
                  j === i ? { ...x, ...patch } : x,
                ),
              })
            }
            onRemove={() => set({ splits: d.splits.filter((_, j) => j !== i) })}
          />
        ))}
      </div>
      <div
        className="flex items-center gap-2 px-3 pb-2"
        style={{ paddingLeft: 140 }}
      >
        {isSplit && (
          <>
            <Button
              variant="ghost"
              size="xs"
              icon={<CirclePlus className="size-3.5" />}
              onClick={() =>
                set({
                  splits: [
                    ...d.splits,
                    {
                      category: null,
                      notes: '',
                      payment:
                        remaining < 0 ? formatMoneyForEdit(-remaining) : '',
                      deposit:
                        remaining > 0 ? formatMoneyForEdit(remaining) : '',
                    },
                  ],
                })
              }
            >
              <Trans>Add another split</Trans>
            </Button>
            {remaining !== 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  // Spread what's left over the splits that have no amount yet (or all of them).
                  const empty = d.splits
                    .map((s, i) => (amountOf(s) === 0 ? i : -1))
                    .filter(i => i >= 0);
                  const targets = empty.length
                    ? empty
                    : d.splits.map((_, i) => i);
                  const share = Math.trunc(remaining / targets.length);
                  const extra = remaining - share * targets.length;
                  set({
                    splits: d.splits.map((s, i) => {
                      if (!targets.includes(i)) return s;
                      const amt =
                        amountOf(s) +
                        share +
                        (i === targets[targets.length - 1] ? extra : 0);
                      return {
                        ...s,
                        payment: amt < 0 ? formatMoneyForEdit(-amt) : '',
                        deposit: amt > 0 ? formatMoneyForEdit(amt) : '',
                      };
                    }),
                  });
                }}
              >
                <Trans>Distribute</Trans>
              </Button>
            )}
            <span
              className={cn(
                'text-[12px]',
                remaining === 0
                  ? 'text-ink-muted'
                  : 'font-semibold text-danger',
              )}
            >
              {t('Remaining to assign: {{amount}}', {
                amount: formatMoney(remaining),
              })}
            </span>
          </>
        )}
        <div className="ml-auto flex gap-2">
          <Button size="xs" onClick={onCancel}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            size="xs"
            variant="primary"
            disabled={!canSave}
            onClick={() => submit(false)}
          >
            <Trans>Save</Trans>
          </Button>
          {isNew && (
            <Button
              size="xs"
              variant="primary"
              disabled={!canSave}
              onClick={() => submit(true)}
            >
              <Trans>Save and add another</Trans>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
