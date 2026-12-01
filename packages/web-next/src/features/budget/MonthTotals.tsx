import { useTranslation } from 'react-i18next';

import { useBudgetType } from '#lib/budget';
import type { BudgetMonth } from '#lib/budget';
import { monthLabel, monthUtils } from '#lib/format';

import { SummaryLine } from './SummaryLine';

/**
 * A month's budget totals (envelope: available funds … To Budget; tracking:
 * expected income … Saved). Used by the side panel and the multi-month cards.
 */
export function MonthTotals({
  month,
  data,
}: {
  month: string;
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const prev = monthLabel(monthUtils.prevMonth(month), 'MMM');
  const next = monthLabel(monthUtils.nextMonth(month), 'MMM');
  return type === 'envelope' ? (
    <>
      <SummaryLine
        label={t('Available funds')}
        value={data?.get('available-funds') ?? 0}
      />
      <SummaryLine
        label={t('Overspent in {{month}}', { month: prev })}
        value={data?.get('last-month-overspent') ?? 0}
      />
      <SummaryLine
        label={t('Budgeted')}
        value={data?.get('total-budgeted') ?? 0}
      />
      <SummaryLine
        label={t('For next month ({{month}})', { month: next })}
        value={-(data?.get('buffered-selected') ?? 0)}
      />
      <SummaryLine
        label={t('To Budget')}
        value={data?.get('to-budget') ?? 0}
        strong
      />
    </>
  ) : (
    <>
      <SummaryLine
        label={t('Expected income')}
        value={data?.get('total-budget-income') ?? 0}
      />
      <SummaryLine
        label={t('Received')}
        value={data?.get('total-income') ?? 0}
      />
      <SummaryLine
        label={t('Budgeted expenses')}
        value={data?.get('total-budgeted') ?? 0}
      />
      <SummaryLine label={t('Spent')} value={data?.get('total-spent') ?? 0} />
      <SummaryLine
        label={t('Saved')}
        value={data?.get('real-saved') ?? 0}
        strong
      />
    </>
  );
}
