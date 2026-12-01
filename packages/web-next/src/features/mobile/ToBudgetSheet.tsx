import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { ArrowRight, PauseCircle } from 'lucide-react';

import { useCategoryOptions } from '#components/pickers/useCategoryOptions';
import { toast } from '#components/ui/Toast';
import { AutoAssignList } from '#features/budget/AutoAssignList';
import {
  toBudgetActions,
  toBudgetSheetValues,
} from '#features/budget/toBudgetMenu';
import { useBudgetActions, useBudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

import { AmountKeypadSheet } from './AmountKeypadSheet';
import { FullPicker } from './FullPicker';
import { Sheet } from './Sheet';
import { SheetRow } from './SheetRow';
import { undoToast } from './undoToast';

/**
 * To Budget actions on phone: YNAB's Assign sheet (Auto list, move to a
 * category, hold for next month), or "Fix" when overbudgeted (take the money
 * back from a category, Actual's cover-overbudgeted).
 */
export function ToBudgetSheet({
  opened,
  onClose,
  month,
  amount,
}: {
  opened: boolean;
  onClose: () => void;
  month: string;
  amount: number;
}) {
  const { t } = useTranslation();
  const a = useBudgetActions();
  const options = useCategoryOptions({ month, excludeIds: [] });
  const [picking, setPicking] = useState<'move' | 'fix' | null>(null);
  // Category picked; next the keypad asks how much (desktop's transfer / cover modals).
  const [target, setTarget] = useState<string | null>(null);
  const targetName = target
    ? (options.find(o => o.value === target)?.label ?? '')
    : '';
  const negative = amount < 0;
  // Desktop's ToBudgetMenu rules (shared with the desktop popover).
  const { data } = useBudgetMonth(month);
  const actions = toBudgetActions(toBudgetSheetValues(n => data?.get(n) ?? 0));
  const holdRows = (
    <>
      {actions.includes('disable-auto-hold') && (
        <SheetRow
          icon={<PauseCircle className="size-5" />}
          onClick={() => {
            onClose();
            a.resetIncomeCarryover.mutate({ month });
            toast(t('Disabled the current auto hold'), { tone: 'success' });
          }}
        >
          <Trans>Disable current auto hold</Trans>
        </SheetRow>
      )}
      {actions.includes('reset-hold') && (
        <SheetRow
          icon={<PauseCircle className="size-5" />}
          onClick={() => {
            onClose();
            a.resetHold.mutate({ month });
            toast(t("Reset next month's buffer"), { tone: 'success' });
          }}
        >
          <Trans>Reset next month's buffer</Trans>
        </SheetRow>
      )}
    </>
  );
  return (
    <>
      <Sheet
        opened={opened && !picking && !target}
        onClose={onClose}
        title={negative ? t('Overbudgeted') : t('To Budget')}
      >
        <div className="space-y-2 pb-2">
          <p className="px-3 text-[13px] text-ink-muted">
            {negative
              ? t(
                  'You budgeted {{amount}} more than you have. Take it back from a category:',
                  { amount: formatMoney(-amount) },
                )
              : t('{{amount}} is ready to budget.', {
                  amount: formatMoney(amount),
                })}
          </p>
          {negative ? (
            <>
              <SheetRow
                icon={<ArrowRight className="size-5" />}
                onClick={() => setPicking('fix')}
              >
                <Trans>Choose a category</Trans>
              </SheetRow>
              {holdRows}
            </>
          ) : (
            <>
              <div className="px-3 text-[12px] font-semibold tracking-wide text-ink-muted uppercase">
                <Trans>Auto</Trans>
              </div>
              <AutoAssignList month={month} onDone={onClose} />
              <div className="px-3 pt-2 text-[12px] font-semibold tracking-wide text-ink-muted uppercase">
                <Trans>Manually</Trans>
              </div>
              <SheetRow
                icon={<ArrowRight className="size-5" />}
                onClick={() => setPicking('move')}
              >
                <Trans>Move to a category</Trans>
              </SheetRow>
              {actions.includes('hold') && (
                <SheetRow
                  icon={<PauseCircle className="size-5" />}
                  onClick={() => {
                    onClose();
                    a.holdForNextMonth.mutate({ month, amount });
                    toast(
                      t('Held {{amount}} for next month', {
                        amount: formatMoney(amount),
                      }),
                      { tone: 'success' },
                    );
                  }}
                >
                  <Trans>Hold for next month</Trans>
                </SheetRow>
              )}
              {holdRows}
            </>
          )}
        </div>
      </Sheet>
      {picking && !target && (
        <FullPicker
          title={picking === 'fix' ? t('Take money from') : t('Move to')}
          options={options}
          value={null}
          onClose={() => setPicking(null)}
          onPick={setTarget}
        />
      )}
      {picking && target && (
        <AmountKeypadSheet
          title={
            picking === 'fix'
              ? t('Take from {{name}}', { name: targetName })
              : t('Move to {{name}}', { name: targetName })
          }
          hint={
            picking === 'fix'
              ? t('Overbudgeted by {{amount}}', {
                  amount: formatMoney(-amount),
                })
              : t('{{amount}} to budget', { amount: formatMoney(amount) })
          }
          initial={Math.abs(amount)}
          onClose={() => {
            setTarget(null);
            setPicking(null);
            onClose();
          }}
          onDone={cents => {
            const run =
              picking === 'fix'
                ? a.coverOverbudgeted.mutateAsync({
                    month,
                    category: target,
                    amount: cents,
                  })
                : a.transferAvailable.mutateAsync({
                    month,
                    amount: cents,
                    category: target,
                  });
            void run.then(() =>
              undoToast(
                t('Moved {{amount}}', { amount: formatMoney(cents) }),
                t('Undo'),
              ),
            );
          }}
        />
      )}
    </>
  );
}
