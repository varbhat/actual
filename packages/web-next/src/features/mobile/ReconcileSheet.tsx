import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// YNAB app reconcile: enter the bank balance with the keypad, then lock
// cleared transactions or add an adjustment for the difference.
import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { cn } from '#components/ui/cn';
import { toast } from '#components/ui/Toast';
import { formatMoney } from '#lib/format';
import {
  clearedBalance,
  createReconciliationTransaction,
  finishReconciliation,
} from '#lib/reconcile';

import { Keypad } from './Keypad';
import { display, evaluate, press } from './keypad';
import { Sheet } from './Sheet';

export function ReconcileSheet({
  account,
  opened,
  onClose,
}: {
  account: AccountEntity;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [expr, setExpr] = useState('');
  const [negative, setNegative] = useState(false);
  const [diff, setDiff] = useState<number | null>(null);
  const target = (evaluate(expr) ?? 0) * (negative ? -1 : 1);
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    await queryClient.invalidateQueries({ queryKey: ['accounts'] });
  };
  const done = async () => {
    if (await finishReconciliation(account, target)) {
      toast(t('Account reconciled!'), { tone: 'success' });
      await refresh();
      close();
    }
  };
  const next = async () => {
    const d = target - (await clearedBalance(account.id));
    if (d === 0) await done();
    else setDiff(d);
  };
  const close = () => {
    setExpr('');
    setDiff(null);
    onClose();
  };
  return (
    <Sheet
      opened={opened}
      onClose={close}
      title={t('Reconcile {{name}}', { name: account.name })}
    >
      {diff == null ? (
        <>
          <div className="px-4 pb-3">
            <p className="text-[14px] text-ink-muted">
              <Trans>Enter your current balance at your bank.</Trans>
            </p>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                aria-label={negative ? t('Make positive') : t('Make negative')}
                onClick={() => setNegative(n => !n)}
                className={cn(
                  'grid size-10 place-items-center rounded-full text-xl font-bold',
                  negative
                    ? 'bg-danger-soft text-danger'
                    : 'bg-funded-bg text-funded-ink',
                )}
              >
                {negative ? '−' : '+'}
              </button>
              <span className="privacy-blur flex-1 text-right text-3xl font-bold tabular-nums">
                {expr ? display(expr, formatMoney) : formatMoney(0)}
              </span>
            </div>
          </div>
          <Keypad
            onKey={k => setExpr(press({ expr }, k).expr)}
            onDone={() => void next()}
          />
        </>
      ) : (
        <div className="space-y-3 px-4 pb-6 text-[14px]">
          <p>
            {t('Your cleared balance is off by {{amount}}.', {
              amount: formatMoney(diff),
            })}
          </p>
          <button
            type="button"
            onClick={async () => {
              await createReconciliationTransaction(account.id, diff);
              await refresh();
              await done();
            }}
            className="w-full rounded-2xl bg-primary py-3 font-bold text-white"
          >
            <Trans>Create adjustment and finish</Trans>
          </button>
          <button
            type="button"
            onClick={() => setDiff(null)}
            className="w-full rounded-2xl bg-primary-soft py-3 font-semibold text-primary"
          >
            <Trans>Change balance</Trans>
          </button>
        </div>
      )}
    </Sheet>
  );
}
