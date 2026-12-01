import { useState } from 'react';
import { Trans } from 'react-i18next';

import {
  getForecastRange,
  summarizeForecastContributors,
} from '@actual-app/core/shared/forecast-contributors';
import type { ForecastResult } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';
import { ScheduleEditorDialog } from '#features/schedules/ScheduleEditorDialog';
import { formatMoney } from '#lib/format';
import { useSchedules } from '#lib/schedules';

import { ForecastContributorsTable } from './ForecastContributorsTable';

/** "What drives this forecast?" — desktop's BalanceForecastContributors. */
export function ForecastContributors({
  forecast,
  start,
  end,
  granularity,
}: {
  forecast: ForecastResult;
  start: string;
  end: string;
  granularity: 'Daily' | 'Monthly';
}) {
  const { data: schedules } = useSchedules();
  const [editing, setEditing] = useState<string | null>(null);
  const { startDate, endDate } = getForecastRange(start, end, granularity);
  const summary = summarizeForecastContributors(
    forecast.dataPoints,
    startDate,
    endDate,
  );
  if (!summary) return null;
  const schedule = schedules?.schedules.find(s => s.id === editing) ?? null;
  const stats = [
    { label: <Trans>Opening balance</Trans>, amount: summary.openingBalance },
    {
      label: <Trans>Recorded transactions (net)</Trans>,
      amount: summary.recordedNet,
    },
    {
      label: <Trans>Scheduled changes (net)</Trans>,
      amount: summary.scheduledNet,
    },
    { label: <Trans>Ending balance</Trans>, amount: summary.endingBalance },
  ];
  return (
    <section aria-labelledby="forecast-contributors-heading" className="mt-6">
      <h2
        id="forecast-contributors-heading"
        className="mb-2 text-[16px] font-semibold"
      >
        <Trans>What drives this forecast?</Trans>
      </h2>
      <p className="mb-3 text-[12px] text-ink-muted">
        <Trans>
          Upcoming schedules follow this report's range and filters. Select a
          schedule to edit it. Recorded occurrences are excluded from scheduled
          changes; transfers between included accounts cancel out.
        </Trans>
      </p>
      <dl className="mb-4 flex flex-wrap gap-x-8 gap-y-3">
        {stats.map((s, i) => (
          <div key={i}>
            <dt className="mb-1 text-[12px] text-ink-muted">{s.label}</dt>
            <dd
              className={cn(
                'privacy-blur font-semibold tabular-nums',
                s.amount < 0 && 'text-danger',
              )}
            >
              {formatMoney(s.amount)}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-6">
        <ForecastContributorsTable
          key={`inflow-${startDate}-${endDate}`}
          direction="inflow"
          contributors={summary.inflows}
          onEditSchedule={setEditing}
        />
        <ForecastContributorsTable
          key={`outflow-${startDate}-${endDate}`}
          direction="outflow"
          contributors={summary.outflows}
          onEditSchedule={setEditing}
        />
      </div>
      {summary.internalTransferCount > 0 && (
        <p className="mt-2 text-[12px] text-ink-muted">
          <Trans count={summary.internalTransferCount}>
            {{ count: summary.internalTransferCount }} internal transfer
            occurrences have no net effect.
          </Trans>
        </p>
      )}
      <ScheduleEditorDialog
        schedule={schedule}
        opened={!!schedule}
        onClose={() => setEditing(null)}
      />
    </section>
  );
}
