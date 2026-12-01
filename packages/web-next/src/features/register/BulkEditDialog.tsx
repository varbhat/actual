// Set one field on many transactions at once (Actual's batch edit), including
// desktop's notes modes (replace / prepend / append / find and replace) and amount.
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { AccountPicker } from '#components/pickers/AccountPicker';
import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { PayeePicker } from '#components/pickers/PayeePicker';
import { Button } from '#components/ui/Button';
import { DateInput } from '#components/ui/DateInput';
import { Dialog } from '#components/ui/Dialog';
import { Field } from '#components/ui/Field';
import { inputClass } from '#components/ui/inputClass';
import { MoneyInput } from '#components/ui/MoneyInput';
import { Segmented } from '#components/ui/Segmented';
import { TextInput } from '#components/ui/TextInput';
import { parseMoney } from '#lib/format';

import type { BatchValue, NotesMode } from './batchEdit';

export type BulkField =
  | 'category'
  | 'payee'
  | 'notes'
  | 'date'
  | 'account'
  | 'amount';

export function BulkEditDialog({
  field,
  count,
  onClose,
  onApply,
}: {
  field: BulkField | null;
  count: number;
  onClose: () => void;
  onApply: (field: BulkField, value: BatchValue, mode: NotesMode) => void;
}) {
  const { t } = useTranslation();
  const [value, setValue] = useState<string | null>(null);
  const [mode, setMode] = useState<NotesMode>('replace');
  const [replace, setReplace] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [deposit, setDeposit] = useState(false);
  const labels: Record<BulkField, string> = {
    category: t('Category'),
    payee: t('Payee'),
    notes: t('Notes'),
    date: t('Date'),
    account: t('Account'),
    amount: t('Amount'),
  };
  const modes: Array<[NotesMode, string]> = [
    ['replace', t('Replace')],
    ['prepend', t('Prepend')],
    ['append', t('Append')],
    ['findAndReplace', t('Find and replace')],
  ];
  const amount = field === 'amount' ? parseMoney(value ?? '') : null;
  let regexError = false;
  if (field === 'notes' && mode === 'findAndReplace' && useRegex && value) {
    try {
      new RegExp(value, 'g');
    } catch {
      regexError = true;
    }
  }
  const canApply =
    field === 'notes'
      ? mode !== 'findAndReplace' || (!!value && !regexError)
      : field === 'amount'
        ? amount != null
        : !!value;
  const reset = () => {
    setValue(null);
    setMode('replace');
    setReplace('');
    setUseRegex(false);
    setDeposit(false);
  };
  const close = () => {
    reset();
    onClose();
  };
  const apply = () => {
    if (!field || !canApply) return;
    if (field === 'amount') {
      onApply(
        field,
        deposit ? Math.abs(amount ?? 0) : -Math.abs(amount ?? 0),
        mode,
      );
    } else if (field === 'notes' && mode === 'findAndReplace') {
      onApply(field, { find: value ?? '', replace, useRegex }, mode);
    } else {
      onApply(field, value, mode);
    }
    close();
  };
  return (
    <Dialog
      opened={field != null}
      onClose={close}
      title={
        field
          ? t('Edit {{field}} for {{count}} transactions', {
              field: labels[field].toLowerCase(),
              count,
            })
          : ''
      }
      size={440}
      footer={
        <>
          <Button onClick={close}>
            <Trans>Cancel</Trans>
          </Button>
          <Button variant="primary" disabled={!canApply} onClick={apply}>
            <Trans>Apply</Trans>
          </Button>
        </>
      }
    >
      {field && (
        <form
          className="space-y-3"
          onSubmit={e => {
            e.preventDefault();
            // Pickers use Enter to choose an option; only plain inputs submit.
            if (field === 'notes' || field === 'date' || field === 'amount') {
              apply();
            }
          }}
        >
          {field === 'notes' && (
            <Segmented
              value={mode}
              onChange={setMode}
              label={t('How to change notes')}
              size="sm"
              fullWidth
              options={modes.map(([m, label]) => ({ value: m, label }))}
            />
          )}
          {field === 'amount' && (
            <Segmented
              value={deposit ? 'deposit' : 'payment'}
              onChange={v => setDeposit(v === 'deposit')}
              label={t('Amount type')}
              fullWidth
              options={[
                { value: 'payment', label: t('Payment') },
                { value: 'deposit', label: t('Deposit') },
              ]}
            />
          )}
          <Field
            label={
              field === 'notes' && mode === 'findAndReplace'
                ? t('Find')
                : labels[field]
            }
          >
            {field === 'category' && (
              <CategoryPicker
                value={value}
                onChange={setValue}
                includeIncome
                autoFocus
              />
            )}
            {field === 'payee' && (
              <PayeePicker value={value} onChange={setValue} autoFocus />
            )}
            {field === 'account' && (
              <AccountPicker value={value} onChange={setValue} autoFocus />
            )}
            {field === 'notes' && (
              <TextInput
                autoFocus
                aria-invalid={regexError}
                value={value ?? ''}
                onChange={e => setValue(e.target.value)}
              />
            )}
            {field === 'date' && (
              <DateInput
                className={inputClass}
                autoFocus
                value={value ?? ''}
                onChange={v => setValue(v)}
              />
            )}
            {field === 'amount' && (
              <MoneyInput
                autoFocus
                aria-label={t('Amount')}
                value={value ?? ''}
                onChange={e => setValue(e.target.value)}
              />
            )}
          </Field>
          {field === 'notes' && mode === 'findAndReplace' && (
            <>
              <Field label={t('Replace with')}>
                <TextInput
                  value={replace}
                  onChange={e => setReplace(e.target.value)}
                />
              </Field>
              <label className="flex items-center gap-2 text-[13px]">
                <input
                  type="checkbox"
                  checked={useRegex}
                  onChange={e => setUseRegex(e.target.checked)}
                  className="size-3.5 accent-[var(--color-primary)]"
                />
                <Trans>Use regular expression</Trans>
              </label>
              {regexError && (
                <p className="text-[12px] text-danger">
                  <Trans>That regular expression isn't valid.</Trans>
                </p>
              )}
            </>
          )}
        </form>
      )}
    </Dialog>
  );
}
