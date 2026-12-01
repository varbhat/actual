import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Create / edit a schedule (Actual's schedule editor, YNAB visual style).
import * as monthUtils from '@actual-app/core/shared/months';
import type {
  RecurConfig,
  RuleConditionEntity,
  RuleEntity,
  ScheduleEntity,
} from '@actual-app/core/types/models';

import { AccountPicker } from '#components/pickers/AccountPicker';
import { PayeePicker } from '#components/pickers/PayeePicker';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { Dialog } from '#components/ui/Dialog';
import { Field } from '#components/ui/Field';
import { inputClass } from '#components/ui/inputClass';
import { MoneyInput } from '#components/ui/MoneyInput';
import { Segmented } from '#components/ui/Segmented';
import { TextInput } from '#components/ui/TextInput';
import { toast } from '#components/ui/Toast';
import { RuleEditorDialog } from '#features/rules/RuleEditorDialog';
import { send } from '#lib/backend';
import { formatMoneyForEdit, parseMoney } from '#lib/format';
import { useScheduleActions } from '#lib/schedules';

import { hasCustomRule } from './customSchedule';
import { RecurrenceEditor } from './RecurrenceEditor';
import { ScheduleTransactions } from './ScheduleTransactions';
import { UpcomingDates } from './UpcomingDates';
import { UpcomingLengthSelect } from './UpcomingLengthSelect';

type AmountOp = 'is' | 'isapprox' | 'isbetween';

export function ScheduleEditorDialog({
  schedule,
  opened,
  onClose,
  initial,
  linkTransactionIds,
}: {
  schedule: ScheduleEntity | null;
  opened: boolean;
  onClose: () => void;
  /** Prefill for a new schedule (e.g. from a transaction being added). */
  initial?: {
    payee: string | null;
    account: string | null;
    amount: number;
    date: string;
  };
  /** New schedule: transactions to link once it's added (register "Create new"). */
  linkTransactionIds?: string[];
}) {
  const { t } = useTranslation();
  const actions = useScheduleActions();
  const [name, setName] = useState('');
  const [payee, setPayee] = useState<string | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [amountOp, setAmountOp] = useState<AmountOp>('isapprox');
  const [amount, setAmount] = useState('');
  const [amount2, setAmount2] = useState('');
  const [outflow, setOutflow] = useState(true);
  const [repeats, setRepeats] = useState(true);
  const [date, setDate] = useState(monthUtils.currentDay());
  const [recur, setRecur] = useState<RecurConfig>({
    frequency: 'monthly',
    interval: 1,
    start: monthUtils.currentDay(),
    endMode: 'never',
  });
  const [autoPost, setAutoPost] = useState(false);
  const [customUpcoming, setCustomUpcoming] = useState<string | null>(null);
  const [ruleToEdit, setRuleToEdit] = useState<RuleEntity | null>(null);
  const [toLink, setToLink] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!opened) return;
    const s = schedule;
    setName(s?.name ?? '');
    setPayee(s?._payee ?? null);
    setAccount(s?._account ?? null);
    const op = (s?._amountOp as AmountOp) ?? 'isapprox';
    setAmountOp(op);
    const amt = s?._amount;
    if (typeof amt === 'object' && amt) {
      setAmount(formatMoneyForEdit(Math.abs(amt.num1)));
      setAmount2(formatMoneyForEdit(Math.abs(amt.num2)));
      setOutflow(amt.num1 <= 0);
    } else {
      setAmount(amt != null ? formatMoneyForEdit(Math.abs(amt)) : '');
      setOutflow((amt ?? -1) <= 0);
    }
    if (s && typeof s._date === 'object') {
      setRepeats(true);
      setRecur(s._date);
    } else {
      setRepeats(!s);
      setDate(typeof s?._date === 'string' ? s._date : monthUtils.currentDay());
    }
    setAutoPost(!!s?.posts_transaction);
    setCustomUpcoming(s?.custom_upcoming_length ?? null);
    setToLink(new Set(s ? [] : (linkTransactionIds ?? [])));
    if (!s && initial) {
      setPayee(initial.payee);
      setAccount(initial.account);
      setAmount(formatMoneyForEdit(Math.abs(initial.amount)));
      setOutflow(initial.amount <= 0);
      setRecur(r => ({ ...r, start: initial.date }));
      setDate(initial.date);
    }
    // initial is read once when the dialog opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, schedule]);

  const buildConditions = () => {
    const sign = outflow ? -1 : 1;
    const a1 = (parseMoney(amount) ?? 0) * sign;
    const a2 = (parseMoney(amount2) ?? 0) * sign;
    return [
      { op: 'is', field: 'payee', value: payee },
      { op: 'is', field: 'account', value: account },
      {
        op: amountOp,
        field: 'amount',
        value:
          amountOp === 'isbetween'
            ? { num1: Math.min(a1, a2), num2: Math.max(a1, a2) }
            : a1,
      },
      {
        op: repeats ? 'isapprox' : 'is',
        field: 'date',
        value: repeats ? recur : date,
      },
    ] as RuleConditionEntity[];
  };

  const save = async () => {
    const conditions = buildConditions();
    try {
      if (schedule) {
        await actions.update.mutateAsync({
          schedule: {
            id: schedule.id,
            name: name || undefined,
            posts_transaction: autoPost,
            custom_upcoming_length: customUpcoming,
          },
          conditions,
          resetNextDate: true,
        });
      } else {
        const id = await actions.create.mutateAsync({
          schedule: {
            name: name || undefined,
            posts_transaction: autoPost,
            custom_upcoming_length: customUpcoming,
          },
          conditions,
        });
        if (toLink.size > 0 && typeof id === 'string') {
          await send('transactions-batch-update', {
            updated: [...toLink].map(txId => ({ id: txId, schedule: id })),
          } as never);
        }
      }
      onClose();
    } catch (e) {
      toast(String((e as Error).message ?? e), { tone: 'error' });
    }
  };

  const cls = cn(inputClass, 'h-9 px-2 text-[13px]');
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={schedule ? t('Edit schedule') : t('Add schedule')}
      size={620}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={!account}
            onClick={() => void save()}
          >
            {schedule ? t('Save') : t('Add')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={t('Schedule name')}>
          <TextInput
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('(optional)')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Payee')}>
            <PayeePicker className="h-9" value={payee} onChange={setPayee} />
          </Field>
          <Field label={t('Account')}>
            <AccountPicker
              className="h-9"
              value={account}
              onChange={setAccount}
            />
          </Field>
        </div>
        <div className="grid grid-cols-[160px_1fr] gap-3">
          <Field label={t('Amount')}>
            <select
              className={cls}
              value={amountOp}
              onChange={e => setAmountOp(e.target.value as AmountOp)}
            >
              <option value="is">{t('is exactly')}</option>
              <option value="isapprox">{t('is approximately')}</option>
              <option value="isbetween">{t('is between')}</option>
            </select>
          </Field>
          <div className="flex items-end gap-2">
            <Segmented
              size="lg"
              label={t('Payment or deposit')}
              value={outflow ? 'payment' : 'deposit'}
              onChange={v => setOutflow(v === 'payment')}
              options={[
                { value: 'payment', label: t('Payment') },
                { value: 'deposit', label: t('Deposit') },
              ]}
            />
            <MoneyInput
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
            {amountOp === 'isbetween' && (
              <MoneyInput
                value={amount2}
                onChange={e => setAmount2(e.target.value)}
              />
            )}
          </div>
        </div>
        <Field label={t('Date')}>
          <Segmented
            size="lg"
            fullWidth
            label={t('Date')}
            value={repeats ? 'repeats' : 'once'}
            onChange={v => setRepeats(v === 'repeats')}
            options={[
              { value: 'once', label: t('Once') },
              { value: 'repeats', label: t('Repeats') },
            ]}
          />
        </Field>
        {repeats ? (
          <>
            <RecurrenceEditor value={recur} onChange={setRecur} />
            <UpcomingDates config={recur} />
          </>
        ) : (
          <DateInput className={cls} value={date} onChange={v => setDate(v)} />
        )}
        <label className="flex items-start gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={autoPost}
            onChange={e => setAutoPost(e.target.checked)}
            className="mt-0.5 size-4 accent-[var(--color-primary)]"
          />
          <span>
            <span className="block font-semibold">
              <Trans>Automatically add transaction</Trans>
            </span>
            <span className="block text-[12px] text-ink-muted">
              {t(
                'If checked, the transaction is added to the account on its date instead of waiting to be matched.',
              )}
            </span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-semibold">
            <Trans>Show as upcoming</Trans>
          </span>
          <UpcomingLengthSelect
            value={customUpcoming}
            onChange={setCustomUpcoming}
            allowDefault
          />
        </div>
        <ScheduleTransactions
          key={schedule?.id ?? 'new'}
          scheduleId={schedule?.id ?? null}
          conditions={buildConditions()}
          selected={toLink}
          onSelectedChange={setToLink}
        />
        {schedule?.rule && (
          <div className="flex flex-wrap items-center justify-end gap-3">
            {hasCustomRule(schedule) && (
              <p className="text-[13px] text-ink-muted">
                <Trans>This schedule has custom conditions and actions</Trans>
              </p>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={async () =>
                setRuleToEdit(
                  (await send('rule-get', {
                    id: schedule.rule,
                  })) as RuleEntity,
                )
              }
            >
              <Trans>Edit as rule</Trans>
            </Button>
          </div>
        )}
      </div>
      <RuleEditorDialog
        rule={ruleToEdit}
        opened={!!ruleToEdit}
        onClose={() => setRuleToEdit(null)}
      />
    </Dialog>
  );
}
