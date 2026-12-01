import { useTranslation } from 'react-i18next';

import type { BudgetMonth } from '#lib/budget';
import { monthLabel } from '#lib/format';

import { InspectorCard } from './InspectorCard';
import { MonthTotals } from './MonthTotals';
import { NotesCard } from './NotesCard';
import { SummaryLine } from './SummaryLine';

export function MonthSummary({
  month,
  data,
}: {
  month: string;
  data?: BudgetMonth;
}) {
  const { t } = useTranslation();
  const name = monthLabel(month, 'MMMM');
  return (
    <div className="space-y-3">
      <InspectorCard title={t("{{month}}'s Summary", { month: name })}>
        <MonthTotals month={month} data={data} />
      </InspectorCard>
      <InspectorCard title={t('Spending')}>
        <SummaryLine
          label={t('Income')}
          value={data?.get('total-income') ?? 0}
        />
        <SummaryLine label={t('Spent')} value={data?.get('total-spent') ?? 0} />
        <SummaryLine
          label={t('Balance')}
          value={data?.get('total-leftover') ?? 0}
          strong
        />
      </InspectorCard>
      <NotesCard id={`budget-${month}`} title={t('Month notes')} />
    </div>
  );
}
