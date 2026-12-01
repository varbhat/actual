import { Trans, useTranslation } from 'react-i18next';

import type { NetWorthWidget } from '@actual-app/core/types/models';

import { BarLineChart } from '#components/charts/BarLineChart';
import { NetWorthChart } from '#components/charts/NetWorthChart';
import { chartColors, seriesPalette } from '#components/charts/palette';
import { FilterBar } from '#components/filters/FilterBar';
import { Segmented } from '#components/ui/Segmented';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { changeText, numberTone } from '#features/reports/numberTone';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { useNetWorth, useRange } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import { Stat } from '#features/reports/widgets/Stat';
import { useNameLookups } from '#features/rules/useNameLookups';
import { formatMoney, monthLabel } from '#lib/format';

type Meta = NonNullable<NetWorthWidget['meta']>;

export function NetWorthReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const names = useNameLookups();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
    mode: 'trend',
  });
  const { data: earliest = '' } = useEarliestMonth();
  const range = useRange(meta.timeFrame);
  // Desktop shows a single month weekly.
  const interval =
    meta.interval ??
    (meta.timeFrame?.mode === 'lastMonth' ? 'Weekly' : 'Monthly');
  const { data = [] } = useNetWorth(range, meta, interval);
  const intervalLabels = {
    Daily: t('Daily'),
    Weekly: t('Weekly'),
    Monthly: t('Monthly'),
    Yearly: t('Yearly'),
  };
  const last = data.at(-1);
  const first = data[0];
  const change = last && first ? last.net - first.net : 0;
  const pct =
    first && first.net !== 0 ? (change / Math.abs(first.net)) * 100 : 0;
  const accountIds = [...new Set(data.flatMap(d => Object.keys(d.byAccount)))];
  return (
    <ReportShell
      title={meta.name || t('Net worth')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <RangePicker
            value={meta.timeFrame}
            range={range}
            earliest={earliest}
            onChange={timeFrame => update({ timeFrame })}
            allowDays
          />
          <FilterBar
            conditions={meta.conditions ?? []}
            conditionsOp={meta.conditionsOp ?? 'and'}
            onChange={(conditions, conditionsOp) =>
              update({ conditions, conditionsOp })
            }
          />
        </>
      }
      actions={
        <>
          <select
            aria-label={t('Change interval')}
            className="h-8 rounded-lg bg-primary-soft px-2 text-[13px] font-semibold text-primary"
            value={interval}
            onChange={e =>
              update({ interval: e.target.value as Meta['interval'] })
            }
          >
            {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as const).map(v => (
              <option key={v} value={v}>
                {intervalLabels[v]}
              </option>
            ))}
          </select>
          <Segmented
            label={t('Mode')}
            value={meta.mode ?? 'trend'}
            onChange={mode => update({ mode })}
            options={[
              { value: 'trend', label: t('Trend') },
              { value: 'stacked', label: t('Stacked') },
            ]}
          />
        </>
      }
    >
      <Card>
        <div className="text-[13px] text-ink-muted">
          <Trans>Net worth</Trans>
        </div>
        <div className="privacy-blur mb-4 text-3xl font-bold tabular-nums">
          {formatMoney(last?.net ?? 0)}
        </div>
        <div className="mb-4 grid max-w-xl grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat
            label={t('Assets')}
            swatch={chartColors.assets}
            value={formatMoney(last?.assets ?? 0)}
          />
          <Stat
            label={t('Debts')}
            swatch={chartColors.debts}
            value={formatMoney(last?.debts ?? 0)}
          />
          {/* Phones: the change (amount + %) gets its own full-width row. */}
          <div className="col-span-2 sm:col-span-1">
            <Stat
              label={t('Change in net worth')}
              tone={numberTone(change)}
              value={`${changeText(change)} ${change >= 0 ? '↑' : '↓'} ${Math.abs(pct).toFixed(1)}%`}
            />
          </div>
        </div>
        {(meta.mode ?? 'trend') === 'trend' ? (
          <NetWorthChart data={data} height={380} />
        ) : (
          <BarLineChart
            ariaLabel={t('Net worth by account')}
            height={380}
            series={accountIds.map(id => names.account(id))}
            colors={accountIds.map(
              (_, i) => seriesPalette[i % seriesPalette.length],
            )}
            bars={data.flatMap(d =>
              accountIds.map(id => ({
                label: d.label ?? monthLabel(d.month, 'MMM yy'),
                series: names.account(id),
                value: d.byAccount[id] ?? 0,
              })),
            )}
            lineLabel={t('Net worth')}
            line={data.map(d => ({
              label: d.label ?? monthLabel(d.month, 'MMM yy'),
              value: d.net,
            }))}
          />
        )}
      </Card>
      <Card>
        <h2 className="mb-1 font-bold">
          <Trans>How is net worth calculated?</Trans>
        </h2>
        <p className="text-[13px] text-ink-muted">
          {t(
            'Net worth is the total balance of all your accounts, on and off budget, at the end of each interval. Positive balances count as assets, negative balances as debts.',
          )}
        </p>
      </Card>
    </ReportShell>
  );
}
