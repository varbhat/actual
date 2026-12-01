import { Trans, useTranslation } from 'react-i18next';

import { Check } from 'lucide-react';

import { cn } from '#components/ui/cn';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney, monthLabel, monthUtils } from '#lib/format';

import { FixOverbudgeted } from './FixOverbudgeted';
import { PositiveActions } from './ToBudgetActions';
import { toBudgetSheetValues } from './toBudgetMenu';

export function EnvelopeCard({
  month,
  data,
}: {
  month: string;
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const amount = data?.get('to-budget') ?? 0;
  const values = toBudgetSheetValues(name => data?.get(name) ?? 0);
  const buffered = values.forNextMonth;
  const state = amount > 0 ? 'positive' : amount < 0 ? 'negative' : 'zero';
  return (
    <div
      className={cn(
        'flex h-[52px] items-center gap-6 rounded-xl px-4',
        state === 'positive' && 'bg-rta text-rta-ink',
        state === 'zero' && 'bg-rta-zero text-ink',
        state === 'negative' && 'bg-rta-negative text-overspent-ink',
      )}
    >
      <div className="leading-tight">
        <div className="text-[20px] font-bold tabular-nums">
          <span className="privacy-blur">{formatMoney(amount)}</span>
        </div>
        <div className="text-[12px] font-medium">
          {state === 'negative'
            ? t('Overbudgeted')
            : state === 'zero'
              ? t('All money budgeted')
              : t('To Budget')}
          {buffered > 0 && (
            <span className="ml-1 opacity-80">
              ·{' '}
              <Trans
                i18nKey="<0>{{amount}}</0> held for {{month}}"
                values={{
                  amount: formatMoney(buffered),
                  month: monthLabel(monthUtils.nextMonth(month), 'MMM'),
                }}
                components={[<span key="amount" className="privacy-blur" />]}
              />
            </span>
          )}
        </div>
      </div>
      {state === 'zero' && (
        <Check
          className="size-7 rounded-full bg-ink-muted p-1 text-canvas"
          strokeWidth={3}
        />
      )}
      {state === 'positive' && (
        <PositiveActions month={month} values={values} />
      )}
      {state === 'negative' && (
        <FixOverbudgeted month={month} amount={amount} values={values} />
      )}
      {state === 'zero' && buffered > 0 && (
        <PositiveActions month={month} values={values} />
      )}
    </div>
  );
}
