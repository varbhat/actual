import { useTranslation } from 'react-i18next';

import { useCrossover } from '#features/reports/calc/useCalc';
import { useCrossoverParams } from '#features/reports/calc/useCrossoverParams';
import type { CrossoverMeta } from '#features/reports/calc/useCrossoverParams';
import { presetTimeFrame, RANGE_PRESETS } from '#features/reports/range';
import { useRange } from '#features/reports/useReportData';
import { formatMoney } from '#lib/format';

import { Stat } from './Stat';
import { formatSummaryNumber } from './summaryFormat';

export function CrossoverCard({ meta }: { meta: CrossoverMeta | null }) {
  const { t } = useTranslation();
  const range = useRange(
    meta?.timeFrame ??
      presetTimeFrame(RANGE_PRESETS.find(p => p.id === 'full')!),
  );
  const params = useCrossoverParams(meta);
  const { data } = useCrossover(range, params);
  return (
    <div className="grid h-full grid-cols-2 content-center gap-4">
      <Stat
        label={t('Years to retire')}
        value={
          data?.yearsToRetire != null
            ? t('{{years}} years', {
                years: formatSummaryNumber(data.yearsToRetire),
              })
            : t('N/A')
        }
      />
      <Stat
        label={t('Target nest egg')}
        value={
          data?.targetNestEgg != null
            ? formatMoney(Math.round(data.targetNestEgg))
            : t('N/A')
        }
      />
      <Stat
        label={t('Target monthly income')}
        value={
          data?.targetMonthlyIncome != null
            ? formatMoney(Math.round(data.targetMonthlyIncome))
            : t('N/A')
        }
      />
      <Stat
        label={t('Current balance')}
        value={formatMoney(Math.round(data?.lastKnownBalance ?? 0))}
      />
    </div>
  );
}
