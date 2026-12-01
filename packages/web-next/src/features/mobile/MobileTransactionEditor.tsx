import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// YNAB app transaction editor: big amount with keypad, grouped field cards.
import * as monthUtils from '@actual-app/core/shared/months';
import { ungroupTransactions } from '@actual-app/core/shared/transactions';
import type { TransactionEntity } from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { ArrowUpDown, CalendarClock, Check, MapPin, X } from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { useCategoryOptions } from '#components/pickers/useCategoryOptions';
import { usePayeeOptions } from '#components/pickers/usePayeeOptions';
import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { toast } from '#components/ui/Toast';
import { reconciledReasonFor } from '#features/register/reconciledCheck';
import { ReconciledConfirmDialog } from '#features/register/ReconciledConfirmDialog';
import type { ReconciledConfirm } from '#features/register/ReconciledConfirmDialog';
import { useLookups } from '#features/register/useLookups';
import { send } from '#lib/backend';
import { useAccounts } from '#lib/data';
import { formatMoney, formatMoneyForEdit, parseMoney } from '#lib/format';
import {
  requestPosition,
  savePayeeLocation,
  useCurrentPosition,
  useForgetPayeeLocation,
  useNearbyPayees,
} from '#lib/payeeLocations';
import { useSyncedPref } from '#lib/prefs';
import {
  fetchTransactionsByIds,
  useTransactionActions,
} from '#lib/transactions';
import { useFormatDate } from '#lib/useFormatDate';

import { ConvertToScheduleSheet } from './ConvertToScheduleSheet';
import { EditorField } from './EditorField';
import { FullPicker } from './FullPicker';
import { Keypad } from './Keypad';
import { display, evaluate, press, toExpr } from './keypad';
import {
  createScheduleFromTransaction,
  futureTransactionInfo,
  isFutureDate,
} from './scheduleFromTransaction';
import { SplitRows } from './SplitRows';
import type { MobileSplit } from './SplitRows';
import { undoToast } from './undoToast';

type Draft = {
  kind: 'payment' | 'deposit';
  expr: string;
  payee: string | null;
  category: string | null;
  account: string | null;
  date: string;
  notes: string;
  cleared: boolean;
};

export function MobileTransactionEditor({
  transactionId,
  defaultAccount,
}: {
  transactionId: string;
  defaultAccount?: string;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const formatDate = useFormatDate();
  const lookups = useLookups();
  const { data: accounts = [] } = useAccounts();
  const actions = useTransactionActions();
  const isNew = transactionId === 'new';
  const { data: existing } = useQuery({
    queryKey: ['transactions', 'one', transactionId],
    enabled: !isNew,
    queryFn: async () =>
      (await fetchTransactionsByIds([transactionId]))[0] ?? null,
  });
  const [d, setD] = useState<Draft>({
    kind: 'payment',
    expr: '',
    payee: null,
    category: null,
    account: defaultAccount ?? null,
    date: monthUtils.currentDay(),
    notes: '',
    cleared: false,
  });
  const [initial, setInitial] = useState<string>('');
  const [keypad, setKeypad] = useState(isNew);
  const [splits, setSplits] = useState<MobileSplit[] | null>(null);
  const [splitPick, setSplitPick] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<ReconciledConfirm | null>(null);
  const [converting, setConverting] = useState<{
    daysUntilTransaction: number;
    upcomingDays: number;
  } | null>(null);
  const [upcomingLength] = useSyncedPref('upcomingScheduledTransactionLength');
  const [picker, setPicker] = useState<
    'payee' | 'transfer' | 'category' | 'account' | null
  >(null);
  useEffect(() => {
    if (!existing) return;
    const next: Draft = {
      kind: existing.amount > 0 ? 'deposit' : 'payment',
      expr: existing.amount ? toExpr(Math.abs(existing.amount)) : '',
      payee: existing.payee ?? null,
      category: existing.category ?? null,
      account: existing.account,
      date: existing.date,
      notes: existing.notes ?? '',
      cleared: !!existing.cleared,
    };
    setD(next);
    setInitial(JSON.stringify(next));
    setSplits(
      existing.is_parent
        ? (existing.subtransactions ?? []).map(c => ({
            id: c.id,
            category: c.category ?? null,
            text: formatMoneyForEdit(Math.abs(c.amount)),
          }))
        : null,
    );
  }, [existing]);
  useEffect(() => {
    if (isNew && !d.account && accounts.length) {
      setD(x => ({
        ...x,
        account:
          accounts.find(a => !a.closed && !a.offbudget)?.id ?? accounts[0].id,
      }));
    }
  }, [isNew, accounts, d.account]);
  const position = useCurrentPosition();
  const { data: nearby } = useNearbyPayees();
  const forgetLocation = useForgetPayeeLocation();
  const payeeOptions = usePayeeOptions({ excludeAccount: d.account });
  const categoryOptions = useCategoryOptions({
    month: d.date.slice(0, 7),
    includeIncome: true,
  });
  const accountOptions = accounts
    .filter(a => !a.closed)
    .map(a => ({
      value: a.id,
      label: a.name,
      group: a.offbudget ? t('Off budget') : t('On budget'),
    }));
  const amount = (evaluate(d.expr) ?? 0) * (d.kind === 'payment' ? -1 : 1);
  const payee = d.payee ? lookups.payees.get(d.payee) : null;
  const transferAcct = payee?.transfer_acct
    ? lookups.accounts.get(payee.transfer_acct)
    : null;
  const account = d.account ? lookups.accounts.get(d.account) : null;
  const categoryDisabled =
    !!transferAcct && !transferAcct.offbudget && !account?.offbudget;
  const isSplit = splits != null;
  const sign = d.kind === 'payment' ? -1 : 1;
  const splitCents = (s: MobileSplit) => (parseMoney(s.text) ?? 0) * sign;
  const remaining = isSplit
    ? amount - splits.reduce((n, s) => n + splitCents(s), 0)
    : 0;
  const dirty = isNew ? !!d.expr || !!d.payee : JSON.stringify(d) !== initial;

  const close = () => {
    if (dirty && !window.confirm(t('Discard changes to this transaction?'))) {
      return;
    }
    router.history.back();
  };
  // Desktop mobile warns before saving a reconciled transaction (any change),
  // or one whose transfer twin is reconciled.
  const save = async () => {
    if (!d.account) return toast(t('Choose an account'), { tone: 'error' });
    if (existing) {
      const reason = existing.reconciled
        ? 'editReconciled'
        : await reconciledReasonFor([existing.id], 'edit');
      if (reason) {
        setConfirm({ reason, onConfirm: () => void doSave() });
        return;
      }
    }
    await doSave();
  };
  const isFuture = isFutureDate(d.date) && !existing?.schedule;
  const createSchedule = async () => {
    if (!d.account) return;
    try {
      await createScheduleFromTransaction({
        date: d.date,
        amount,
        payee: d.payee,
        account: d.account,
        category: categoryDisabled || isSplit ? null : d.category,
        notes: d.notes,
        is_parent: isSplit,
        subtransactions: isSplit
          ? splits.map(s => ({
              amount: splitCents(s),
              payee: d.payee,
              category: s.category,
              notes: '',
            }))
          : undefined,
      });
    } catch {
      return toast(t('Failed to create schedule'), { tone: 'error' });
    }
    if (existing) {
      try {
        await send('transaction-delete', { id: existing.id });
      } catch {
        toast(
          t(
            'Schedule created, but the original transaction could not be deleted',
          ),
          { tone: 'error' },
        );
      }
    }
    toast(t('Schedule created successfully'), { tone: 'success' });
    await queryClient.invalidateQueries();
    router.history.back();
  };
  const schedule = () => {
    if (!d.account) {
      return toast(t('Account is a required field'), { tone: 'error' });
    }
    if (isSplit && remaining !== 0) {
      return toast(t('Split amounts must add up to the total.'), {
        tone: 'error',
      });
    }
    const info = futureTransactionInfo(d.date, upcomingLength ?? '7');
    if (info.isBeyondWindow) setConverting(info);
    else void createSchedule();
  };
  const doSave = async () => {
    if (!d.account) return;
    const fields = {
      account: d.account,
      payee: d.payee,
      category: categoryDisabled ? null : d.category,
      date: d.date,
      notes: d.notes,
      cleared: d.cleared,
    };
    if (isSplit && remaining !== 0) {
      return toast(t('Split amounts must add up to the total.'), {
        tone: 'error',
      });
    }
    if (isNew) {
      await actions.add.mutateAsync({
        transaction: {
          ...fields,
          amount,
          ...(isSplit ? { category: null } : {}),
        } as never,
        subtransactions: isSplit
          ? splits.map(s => ({
              category: s.category ?? undefined,
              amount: splitCents(s),
              payee: d.payee ?? undefined,
            }))
          : undefined,
      });
    } else if (existing && isSplit) {
      const before = existing.subtransactions ?? [];
      const keep = new Set(splits.filter(s => s.id).map(s => s.id));
      await send('transactions-batch-update', {
        updated: [
          {
            id: existing.id,
            ...fields,
            amount,
            category: null,
            is_parent: true,
          },
          ...splits
            .filter(s => s.id)
            .map(s => ({
              id: s.id,
              category: s.category,
              amount: splitCents(s),
              account: d.account,
              date: d.date,
              cleared: d.cleared,
            })),
        ],
        added: splits
          .filter(s => !s.id)
          .map(s => ({
            id: uuid(),
            parent_id: existing.id,
            is_child: true,
            category: s.category,
            amount: splitCents(s),
            payee: d.payee,
            account: d.account,
            date: d.date,
            cleared: d.cleared,
          })),
        deleted: before.filter(c => !keep.has(c.id)).map(c => ({ id: c.id })),
      } as never);
    } else if (existing) {
      const flat = ungroupTransactions([existing]);
      const changed = {
        ...flat[0],
        ...fields,
        amount,
        category: isSplit ? null : fields.category,
      } as TransactionEntity;
      await actions.save.mutateAsync({ all: flat, changed });
    }
    await queryClient.invalidateQueries();
    router.history.back();
  };
  const remove = async () => {
    if (!existing || !window.confirm(t('Delete this transaction?'))) return;
    await actions.remove.mutateAsync({
      all: ungroupTransactions([existing]),
      ids: [existing.id],
    });
    undoToast(t('Transaction deleted'), t('Undo'));
    router.history.back();
  };
  const pickerProps =
    picker === 'payee'
      ? {
          title: t('Payee'),
          options: [
            ...(nearby ?? []).map(n => ({
              value: n.payee.id,
              label: n.payee.name,
              group: t('Near you'),
              // Desktop's "Forget location" on a nearby payee.
              right: (
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={t('Forget location of {{name}}', {
                    name: n.payee.name,
                  })}
                  onClick={e => {
                    e.stopPropagation();
                    forgetLocation.mutate(n.location.id);
                    toast(t('Location forgotten'), { tone: 'success' });
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      forgetLocation.mutate(n.location.id);
                    }
                  }}
                  className="rounded-full px-2 py-1 text-[12px] font-semibold text-primary"
                >
                  <Trans>Forget</Trans>
                </span>
              ),
            })),
            ...payeeOptions,
          ],
          value: d.payee,
          placeholder: t('Find or add a payee'),
          top: !position ? (
            <button
              type="button"
              onClick={() =>
                void requestPosition().catch(e =>
                  toast(String((e as Error).message), { tone: 'error' }),
                )
              }
              className="mb-2 flex w-full items-center gap-3 rounded-xl bg-card px-4 py-3 text-left shadow-sm"
            >
              <MapPin className="size-5 text-primary" />
              <span>
                <span className="block text-[14px] font-semibold">
                  <Trans>Near you</Trans>
                </span>
                <span className="block text-[12px] text-ink-muted">
                  <Trans>Use your location to suggest nearby payees</Trans>
                </span>
              </span>
            </button>
          ) : undefined,
          onCreate: async (name: string) => {
            const id = (await send('payee-create', { name })) as string;
            await queryClient.invalidateQueries({ queryKey: ['payees'] });
            setD(x => ({ ...x, payee: id }));
            setPicker(null);
          },
          onPick: async (v: string) => {
            setD(x => ({ ...x, payee: v }));
            setPicker(null);
            if (isNew && !d.category) {
              const ruled = (await send('rules-run', {
                transaction: {
                  id: 'preview',
                  account: d.account ?? '',
                  date: d.date,
                  amount,
                  payee: v,
                } as never,
              })) as { category?: string } | null;
              if (ruled?.category) {
                setD(x => ({ ...x, category: ruled.category ?? null }));
              }
            }
          },
        }
      : picker === 'transfer'
        ? {
            title: d.kind === 'payment' ? t('Transfer to') : t('Transfer from'),
            options: accounts
              .filter(a => !a.closed && a.id !== d.account)
              .flatMap(a => {
                const p = [...lookups.payees.values()].find(
                  x => x.transfer_acct === a.id,
                );
                return p
                  ? [
                      {
                        value: p.id,
                        label: a.name,
                        group: a.offbudget ? t('Off budget') : t('On budget'),
                      },
                    ]
                  : [];
              }),
            value: d.payee,
            onPick: (v: string) => {
              setD(x => ({ ...x, payee: v, category: null }));
              setPicker(null);
            },
          }
        : picker === 'category'
          ? {
              title: t('Category'),
              options: categoryOptions,
              value: d.category,
              onPick: (v: string) => {
                setD(x => ({ ...x, category: v }));
                setPicker(null);
              },
            }
          : picker === 'account'
            ? {
                title: t('Account'),
                options: accountOptions,
                value: d.account,
                onPick: (v: string) => {
                  setD(x => ({ ...x, account: v }));
                  setPicker(null);
                },
              }
            : null;

  return (
    <div className="flex h-full flex-col bg-band">
      <header
        className={cn(
          'shrink-0 px-3 pt-[max(8px,env(safe-area-inset-top))] pb-4 text-white',
          // YNAB colours the header by type: transfer indigo, deposit green.
          transferAcct
            ? 'bg-gradient-to-b from-[#3b3f9e] to-[#5b5ff0]'
            : d.kind === 'deposit'
              ? 'bg-gradient-to-b from-[#3d7d0f] to-[#508316]'
              : 'bg-gradient-to-b from-shell to-shell-active',
        )}
      >
        <div className="flex items-center">
          <button
            type="button"
            aria-label={t('Close')}
            onClick={close}
            className="rounded-full p-2 hover:bg-white/10"
          >
            <X className="size-5" />
          </button>
          <div className="mx-auto flex rounded-full bg-white/15 p-0.5 text-[13px] font-semibold">
            {(['payment', 'deposit', 'transfer'] as const).map(k => {
              const active =
                k === 'transfer'
                  ? !!transferAcct
                  : !transferAcct && d.kind === k;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (k === 'transfer') {
                      setPicker('transfer');
                      return;
                    }
                    // Leaving a transfer: the other account is no longer the payee.
                    setD(x => ({
                      ...x,
                      kind: k,
                      payee: transferAcct ? null : x.payee,
                    }));
                  }}
                  className={cn(
                    'rounded-full px-3 py-1',
                    // Fixed colours: the header is always dark, and `ink` turns
                    // light in dark mode (white-on-white).
                    active ? 'bg-white text-[#191818]' : 'text-white/85',
                  )}
                >
                  {k === 'payment'
                    ? t('Payment')
                    : k === 'deposit'
                      ? t('Deposit')
                      : t('Transfer')}
                </button>
              );
            })}
          </div>
          <span className="w-9" />
        </div>
        <button
          type="button"
          onClick={() => setKeypad(true)}
          className="privacy-blur mt-3 block w-full text-center text-4xl font-bold tabular-nums"
        >
          {d.expr ? display(d.expr, n => formatMoney(n)) : formatMoney(0)}
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto pb-24">
        <section className="mx-3 mt-3 overflow-hidden rounded-2xl bg-card shadow-sm">
          <EditorField
            label={t('Payee')}
            value={
              transferAcct
                ? d.kind === 'payment'
                  ? t('Transfer to {{name}}', { name: transferAcct.name })
                  : t('Transfer from {{name}}', { name: transferAcct.name })
                : payee?.name
            }
            placeholder={t('Choose payee')}
            onClick={() => setPicker('payee')}
          />
          {transferAcct && (
            <div className="border-b border-line px-4 py-2 text-[13px]">
              <button
                type="button"
                onClick={() =>
                  setD(x => ({
                    ...x,
                    kind: x.kind === 'payment' ? 'deposit' : 'payment',
                  }))
                }
                className="flex items-center gap-1.5 font-semibold text-primary"
              >
                <ArrowUpDown className="size-4" />
                {d.kind === 'payment'
                  ? t('Switch to "Transfer from"')
                  : t('Switch to "Transfer to"')}
              </button>
            </div>
          )}
          {position && d.payee && !transferAcct && (
            <div className="border-b border-line px-4 py-2 text-[13px]">
              <button
                type="button"
                onClick={() =>
                  void savePayeeLocation(d.payee!)
                    .then(() =>
                      toast(
                        t('Location saved for {{name}}', {
                          name: payee?.name ?? '',
                        }),
                        { tone: 'success' },
                      ),
                    )
                    .catch(e =>
                      toast(String((e as Error).message), { tone: 'error' }),
                    )
                }
                className="font-semibold text-primary"
              >
                <Trans>Save this location for the payee</Trans>
              </button>
            </div>
          )}
          <EditorField
            label={t('Category')}
            value={
              isSplit
                ? t('Split (multiple categories)')
                : categoryDisabled
                  ? t('Transfer')
                  : d.category
                    ? lookups.categories.get(d.category)?.name
                    : ''
            }
            placeholder={t('Choose category')}
            onClick={
              isSplit || categoryDisabled
                ? undefined
                : () => setPicker('category')
            }
          />
          <EditorField
            label={t('Account')}
            value={account?.name}
            placeholder={t('Choose account')}
            onClick={() => setPicker('account')}
          />
          <label className="flex items-center gap-3 px-4 py-3">
            <span className="w-24 shrink-0 text-[13px] text-ink-muted">
              <Trans>Date</Trans>
            </span>
            <DateInput
              required
              aria-label={t('Date')}
              value={d.date}
              onChange={v => setD(x => ({ ...x, date: v }))}
              className="flex-1 bg-transparent text-[15px] outline-none"
            />
            <span className="sr-only">{formatDate(d.date)}</span>
          </label>
        </section>
        {/* "Filter by this value" on phones (no hover): open the register
            filtered to this transaction's payee or category. */}
        {existing && (d.payee || (d.category && !isSplit)) && (
          <div className="mx-3 mt-2 flex flex-wrap items-center gap-2 px-1 text-[13px]">
            <span className="text-ink-muted">
              <Trans>Show all transactions:</Trans>
            </span>
            {d.payee && (
              <button
                type="button"
                onClick={() =>
                  void navigate({
                    to: '/accounts',
                    search: {
                      conditions: [
                        {
                          field: 'payee',
                          op: 'is',
                          value: d.payee,
                          type: 'id',
                        },
                      ],
                    } as never,
                  })
                }
                className="rounded-full bg-primary-soft px-3 py-1 font-semibold text-primary"
              >
                {transferAcct?.name ?? payee?.name ?? t('Payee')}
              </button>
            )}
            {d.category && !isSplit && (
              <button
                type="button"
                onClick={() =>
                  void navigate({
                    to: '/accounts',
                    search: {
                      conditions: [
                        {
                          field: 'category',
                          op: 'is',
                          value: d.category,
                          type: 'id',
                        },
                      ],
                    } as never,
                  })
                }
                className="rounded-full bg-primary-soft px-3 py-1 font-semibold text-primary"
              >
                {lookups.categories.get(d.category)?.name ?? t('Category')}
              </button>
            )}
          </div>
        )}
        {!categoryDisabled && !isSplit && (
          <button
            type="button"
            onClick={() =>
              setSplits([
                {
                  category: d.category,
                  text: d.expr
                    ? formatMoneyForEdit(Number(evaluate(d.expr) ?? 0))
                    : '',
                },
                { category: null, text: '' },
              ])
            }
            className="mx-4 mt-2 text-[13px] font-semibold text-primary"
          >
            <Trans>Split</Trans>
          </button>
        )}
        {isSplit && (
          <SplitRows
            splits={splits}
            remaining={remaining}
            lookups={lookups}
            onChange={next => setSplits(next.length ? next : null)}
            onPickCategory={setSplitPick}
          />
        )}
        <section className="mx-3 mt-3 overflow-hidden rounded-2xl bg-card shadow-sm">
          <label className="flex items-start gap-3 border-b border-line px-4 py-3">
            <span className="w-24 shrink-0 pt-0.5 text-[13px] text-ink-muted">
              <Trans>Notes</Trans>
            </span>
            <textarea
              rows={2}
              aria-label={t('Notes')}
              value={d.notes}
              onChange={e => setD(x => ({ ...x, notes: e.target.value }))}
              className="flex-1 resize-none bg-transparent text-[15px] outline-none"
            />
          </label>
          <label className="flex items-center gap-3 px-4 py-3">
            <span className="flex-1 text-[15px]">
              <Trans>Cleared</Trans>
            </span>
            <input
              type="checkbox"
              checked={d.cleared}
              onChange={e => setD(x => ({ ...x, cleared: e.target.checked }))}
              className="size-5 accent-[#4c9a1a]"
            />
          </label>
        </section>
        {!isNew && (
          <button
            type="button"
            onClick={() => void remove()}
            className="mx-3 mt-4 w-[calc(100%-24px)] rounded-2xl bg-danger-soft py-3 font-semibold text-danger"
          >
            <Trans>Delete transaction</Trans>
          </button>
        )}
      </div>
      {keypad ? (
        <Keypad
          onKey={k =>
            setD(x => ({ ...x, expr: press({ expr: x.expr }, k).expr }))
          }
          onDone={() => setKeypad(false)}
        />
      ) : (
        <div className="absolute right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-20 flex gap-2">
          {isFuture && (
            <button
              type="button"
              onClick={schedule}
              className="flex h-12 items-center gap-2 rounded-2xl bg-card px-4 font-bold text-primary shadow-pop"
            >
              <CalendarClock className="size-5" /> <Trans>Schedule</Trans>
            </button>
          )}
          <button
            type="button"
            onClick={() => void save()}
            className="flex h-12 items-center gap-2 rounded-2xl bg-primary px-5 font-bold text-white shadow-pop"
          >
            <Check className="size-5" /> <Trans>Save</Trans>
          </button>
        </div>
      )}
      <ReconciledConfirmDialog
        confirm={confirm}
        onClose={() => setConfirm(null)}
      />
      {converting && (
        <ConvertToScheduleSheet
          {...converting}
          onConfirm={() => void createSchedule()}
          onClose={() => setConverting(null)}
        />
      )}
      {splitPick != null && splits && (
        <FullPicker
          title={t('Category')}
          options={categoryOptions}
          value={splits[splitPick]?.category ?? null}
          onPick={v => {
            setSplits(
              splits.map((x, j) =>
                j === splitPick ? { ...x, category: v } : x,
              ),
            );
            setSplitPick(null);
          }}
          onClose={() => setSplitPick(null)}
        />
      )}
      {pickerProps && (
        <FullPicker {...pickerProps} onClose={() => setPicker(null)} />
      )}
    </div>
  );
}
