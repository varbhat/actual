import { Fragment, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { v4 as uuid } from 'uuid';

import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { chartColors, seriesPalette } from '#components/charts/palette';
import { FilterBar } from '#components/filters/FilterBar';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { Segmented } from '#components/ui/Segmented';
import { Card } from '#features/reports/Card';
import { CheckList } from '#features/reports/CheckList';
import { ForecastContributors } from '#features/reports/ForecastContributors';
import { ForecastLinesEditor } from '#features/reports/ForecastLinesEditor';
import { forecastWindow } from '#features/reports/forecastRange';
import { ForecastRangeSelect } from '#features/reports/ForecastRangeSelect';
import { ReportShell } from '#features/reports/ReportShell';
import {
  activeSeries,
  useForecast,
  useForecastLines,
} from '#features/reports/useForecast';
import type { ForecastMeta } from '#features/reports/useForecast';
import { useWidgetState } from '#features/reports/useWidgetState';
import { Stat } from '#features/reports/widgets/Stat';
import { useBudgetType } from '#lib/budget';
import { useAccounts } from '#lib/data';
import { formatMoney } from '#lib/format';
import { useFormatDate } from '#lib/useFormatDate';

const Y_AXIS_BASES = ['Auto', 'Zero-Based'] as const;

export function BalanceForecastReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { data: accounts = [] } = useAccounts();
  const { meta, update, save, dirty } = useWidgetState<ForecastMeta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
    granularity: 'Daily',
    source: 'schedules',
    monthsFromToday: 3,
  });
  const granularity = meta.granularity ?? 'Daily';
  const budgetType = useBudgetType();
  // Tracking-budget forecasts only exist for tracking budgets (as in Actual).
  const source =
    meta.source === 'tracking-budget' && budgetType === 'tracking'
      ? 'tracking-budget'
      : 'schedules';
  const yAxisBase = meta.yAxisBase ?? 'Auto';
  const zeroBased = yAxisBase === 'Zero-Based';
  const yAxisLabels = { Auto: t('Auto'), 'Zero-Based': t('Zero-Based') };
  const { start, end } = forecastWindow({ ...meta, source });
  const { data } = useForecast({ ...meta, source }, start, end);
  const series = activeSeries({ ...meta, source });
  const { data: lines = [] } = useForecastLines(
    { ...meta, source },
    start,
    end,
  );
  const [editingLines, setEditingLines] = useState(false);
  const lineName = (name: string, i: number) =>
    name.trim() || t('Line {{number}}', { number: i + 1 });
  const xOf = (date: string) =>
    meta.granularity === 'Monthly' ? date.slice(0, 7) : date.slice(5);
  const open = accounts.filter(a => !a.closed);
  const sourceLabels = {
    schedules: t('Scheduled transactions'),
    tracking: t('Tracking budget'),
  };
  const select =
    'h-8 rounded-lg bg-primary-soft px-2 text-[13px] font-semibold text-primary';
  return (
    <ReportShell
      title={meta.name || t('Balance forecast')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <ForecastRangeSelect
            meta={{ ...meta, source }}
            start={start}
            end={end}
            onChange={update}
          />
          {budgetType === 'tracking' && (
            <select
              aria-label={t('Forecast source')}
              className={select}
              value={source}
              onChange={e =>
                update({ source: e.target.value as ForecastMeta['source'] })
              }
            >
              <option value="schedules">{sourceLabels.schedules}</option>
              <option value="tracking-budget">{sourceLabels.tracking}</option>
            </select>
          )}
          <select
            aria-label={t('Y-axis')}
            className={select}
            value={yAxisBase}
            onChange={e =>
              update({
                yAxisBase: e.target.value as ForecastMeta['yAxisBase'],
              })
            }
          >
            {Y_AXIS_BASES.map(v => (
              <option key={v} value={v}>
                {yAxisLabels[v]}
              </option>
            ))}
          </select>
          {!series && (
            <>
              <span className="w-56">
                <CheckList
                  label={t('accounts')}
                  items={open}
                  selected={meta.accounts ?? open.map(a => a.id)}
                  onChange={ids => update({ accounts: ids })}
                />
              </span>
              <FilterBar
                conditions={meta.conditions ?? []}
                conditionsOp={meta.conditionsOp ?? 'and'}
                onChange={(conditions, conditionsOp) =>
                  update({ conditions, conditionsOp })
                }
              />
            </>
          )}
        </>
      }
      actions={
        <>
          {source !== 'tracking-budget' && (
            <Button
              size="sm"
              aria-expanded={editingLines}
              aria-controls="forecast-series-editor"
              onClick={() => {
                if (!meta.series?.length) {
                  update({
                    series: [
                      {
                        id: uuid(),
                        name: t('Line {{number}}', { number: 1 }),
                        accounts: meta.accounts,
                        conditions: meta.conditions ?? [],
                        conditionsOp: meta.conditionsOp ?? 'and',
                      },
                    ],
                  });
                }
                setEditingLines(!editingLines);
              }}
            >
              {editingLines ? (
                <Trans>Hide line editor</Trans>
              ) : series ? (
                <Trans>Edit lines</Trans>
              ) : (
                <Trans>Compare lines</Trans>
              )}
            </Button>
          )}
          <Segmented
            value={granularity}
            onChange={g => update({ granularity: g })}
            label={t('Granularity')}
            options={[
              { value: 'Daily', label: t('Daily') },
              { value: 'Monthly', label: t('Monthly') },
            ]}
          />
        </>
      }
    >
      {series && editingLines && (
        <Card>
          <ForecastLinesEditor
            series={series}
            onChange={s => update({ series: s })}
          />
        </Card>
      )}
      {series ? (
        <Card>
          <div
            className="mb-4 grid max-w-3xl gap-x-6 gap-y-1 text-[13px]"
            style={{ gridTemplateColumns: 'auto auto auto' }}
          >
            <span className="font-semibold text-ink-muted">
              <Trans>Line</Trans>
            </span>
            <span className="text-right font-semibold text-ink-muted">
              <Trans>Ending balance</Trans>
            </span>
            <span className="text-right font-semibold text-ink-muted">
              <Trans>Lowest point</Trans>
            </span>
            {series.map((line, i) => {
              const d = lines.find(l => l.id === line.id);
              return (
                <Fragment key={line.id}>
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{
                        background: seriesPalette[i % seriesPalette.length],
                      }}
                    />
                    {lineName(line.name, i)}
                  </span>
                  <span className="privacy-blur text-right tabular-nums">
                    <span className="privacy-blur">
                      {formatMoney(d?.end ?? 0)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'privacy-blur text-right tabular-nums',
                      (d?.lowest?.balance ?? 0) < 0 && 'text-danger',
                    )}
                  >
                    {d?.lowest
                      ? `${formatMoney(d.lowest.balance)} · ${formatDate(d.lowest.date)}`
                      : '—'}
                  </span>
                </Fragment>
              );
            })}
          </div>
          <LineSeriesChart
            ariaLabel={t('Balance forecast')}
            height={380}
            zeroBased={zeroBased}
            series={series.map((l, i) => lineName(l.name, i))}
            colors={series.map(
              (_, i) => seriesPalette[i % seriesPalette.length],
            )}
            points={series.flatMap((line, i) =>
              (lines.find(l => l.id === line.id)?.points ?? []).map(p => ({
                x: xOf(p.date),
                series: lineName(line.name, i),
                value: p.balance,
              })),
            )}
          />
        </Card>
      ) : (
        <Card>
          <div className="mb-4 grid max-w-2xl grid-cols-2 gap-4 md:grid-cols-3">
            <Stat
              label={t('Ending balance')}
              value={formatMoney(data?.end ?? 0)}
            />
            <Stat
              label={t('Lowest point')}
              tone={(data?.lowest?.balance ?? 0) < 0 ? 'negative' : undefined}
              value={
                data?.lowest
                  ? `${formatMoney(data.lowest.balance)} · ${formatDate(data.lowest.date)}`
                  : '—'
              }
            />
            <Stat
              label={t('Range')}
              value={`${formatDate(start)} – ${formatDate(end)}`}
            />
          </div>
          <LineSeriesChart
            ariaLabel={t('Balance forecast')}
            height={380}
            zeroBased={zeroBased}
            series={[t('Forecast balance')]}
            colors={[chartColors.assets]}
            points={(data?.points ?? []).map(p => ({
              x:
                meta.granularity === 'Monthly'
                  ? p.date.slice(0, 7)
                  : p.date.slice(5),
              series: t('Forecast balance'),
              value: p.balance,
            }))}
          />
          <p className="mt-2 text-[12px] text-ink-muted">
            {t(
              'Projects balances from your current balances plus upcoming schedules (or your tracking budget).',
            )}
          </p>
          {source === 'schedules' && data?.result && (
            <ForecastContributors
              forecast={data.result}
              start={start}
              end={end}
              granularity={meta.granularity ?? 'Daily'}
            />
          )}
        </Card>
      )}
    </ReportShell>
  );
}
