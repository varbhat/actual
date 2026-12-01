// YNAB's reconcile prompt: "Is your current balance $X?" → Yes / No (enter it).
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Field } from '#components/ui/Field';
import { MoneyInput } from '#components/ui/MoneyInput';
import { Popover } from '#components/ui/Popover';
import { formatMoney, formatMoneyForEdit, parseMoney } from '#lib/format';

export function ReconcilePopover({
  cleared,
  syncedBalance,
  onReconcile,
}: {
  cleared: number;
  /** Bank-reported balance from bank sync (`balance_current`), if any. */
  syncedBalance?: number | null;
  onReconcile: (target: number) => void;
}) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [step, setStep] = useState<'ask' | 'enter'>('ask');
  const [value, setValue] = useState('');
  return (
    <Popover
      opened={opened}
      onChange={o => {
        setOpened(o);
        if (!o) setStep('ask');
      }}
      width={280}
      position="bottom-end"
      target={
        <Button variant="primary" size="md" onClick={() => setOpened(o => !o)}>
          <Trans>Reconcile</Trans>
        </Button>
      }
    >
      {step === 'ask' ? (
        <div className="space-y-3">
          <div className="rounded-lg bg-surface p-3 text-center">
            <div className="text-[13px] text-ink-muted">
              <Trans>Is your cleared balance</Trans>
            </div>
            <div className="text-[20px] font-bold tabular-nums">
              <span className="privacy-blur">{formatMoney(cleared)}</span>?
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="primary"
              onClick={() => {
                setValue(formatMoneyForEdit(cleared));
                setStep('enter');
              }}
            >
              <Trans>No</Trans>
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpened(false);
                onReconcile(cleared);
              }}
            >
              <Trans>Yes</Trans>
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={e => {
            e.preventDefault();
            setOpened(false);
            setStep('ask');
            onReconcile(parseMoney(value) ?? 0);
          }}
        >
          <Field label={t('Current balance at your bank')}>
            <MoneyInput
              autoFocus
              value={value}
              onChange={e => setValue(e.target.value)}
            />
          </Field>
          <div className="flex justify-end gap-2">
            {syncedBalance != null && (
              <Button
                onClick={() => setValue(formatMoneyForEdit(syncedBalance))}
              >
                <Trans>Use last synced total</Trans>
              </Button>
            )}
            <Button type="submit" variant="primary">
              <Trans>Next</Trans>
            </Button>
          </div>
        </form>
      )}
    </Popover>
  );
}
