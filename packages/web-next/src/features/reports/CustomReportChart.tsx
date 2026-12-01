import { Trans, useTranslation } from 'react-i18next';

import type { CustomReportEntity } from '@actual-app/core/types/models';

import { BarLineChart } from '#components/charts/BarLineChart';
import { DonutChart } from '#components/charts/DonutChart';
import { LineSeriesChart } from '#components/charts/LineSeriesChart';
import { seriesPalette } from '#components/charts/palette';
import { formatMoney } from '#lib/format';

import { BreakdownList } from './BreakdownList';
import { CustomReportTable } from './CustomReportTable';
import type { Period } from './periods';
import type { ReportRow } from './reportRows';

/** Least-squares line through the values (Actual's "Show trend lines"). */
export function trendLine(values: number[]): number[] {
  const n = values.length;
  if (n < 2) return values;
  const xMean = (n - 1) / 2;
  const yMean = values.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  values.forEach((y, x) => {
    num += (x - xMean) * (y - yMean);
    den += (x - xMean) ** 2;
  });
  const slope = den ? num / den : 0;
  return values.map((_, x) => Math.round(yMean + slope * (x - xMean)));
}

export type KeyTotal = ReportRow;

/** Renders a custom report's rows as its chosen graph type. */
export function CustomReportChart({
  report,
  rows,
  periods,
  height = 420,
  compact = false,
  display = { legend: true, summary: false, labels: false },
  onDrill,
}: {
  report: CustomReportEntity;
  rows: ReportRow[];
  periods: Period[];
  height?: number;
  /** Dashboard card: no legend list beside the donut. */
  compact?: boolean;
  /** Actual's report view toggles (local reportsViewLegend / Summary / Label). */
  display?: { legend: boolean; summary: boolean; labels: boolean };
  /** Click on a row and/or interval → its transactions. */
  onDrill?: (row?: ReportRow, periodKey?: string) => void;
}) {
  const { t } = useTranslation();
  const color = (i: number) => seriesPalette[i % seriesPalette.length];
  const total = rows.reduce((s, r) => s + r.total, 0);
  const byName = (name?: string) => rows.find(r => r.name === name);
  const periodOf = (label: string) => periods.find(p => p.label === label);
  if (!rows.length) {
    return (
      <p className="py-16 text-center text-[13px] text-ink-muted">
        <Trans>No data for this range and these filters.</Trans>
      </p>
    );
  }
  const label = report.name || t('Custom report');
  const graph = (() => {
    switch (report.graphType) {
      case 'DonutGraph': {
        // Category+Group: an inner ring of groups around their categories.
        const groups = report.groupBy === 'CategoryGroup' ? groupsOf(rows) : [];
        const groupColor = new Map(groups.map((g, i) => [g.id, color(i)]));
        const sliceColor = (r: ReportRow, i: number) =>
          r.group ? (groupColor.get(r.group.id) ?? color(i)) : color(i);
        return (
          <div
            className={
              compact
                ? ''
                : 'grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]'
            }
          >
            <DonutChart
              ariaLabel={label}
              height={height}
              centerLabel={groups.length ? undefined : t('Total')}
              centerValue={groups.length ? undefined : formatMoney(total)}
              slices={rows.map((r, i) => ({
                name: r.name,
                value: Math.abs(r.total),
                color: sliceColor(r, i),
              }))}
              innerSlices={
                groups.length
                  ? groups.map((g, i) => ({
                      name: g.name,
                      value: g.total,
                      color: color(i),
                    }))
                  : undefined
              }
              onSelect={
                onDrill
                  ? name => {
                      const row = byName(name);
                      if (row) onDrill(row);
                    }
                  : undefined
              }
            />
            {!compact && (
              <div className="pr-1">
                <BreakdownList
                  rows={rows.map((r, i) => ({
                    key: r.key,
                    name: r.group ? `${r.group.name} › ${r.name}` : r.name,
                    value: r.total,
                    color: sliceColor(r, i),
                  }))}
                  onSelect={
                    onDrill
                      ? key => onDrill(rows.find(r => r.key === key))
                      : undefined
                  }
                />
              </div>
            )}
          </div>
        );
      }
      case 'BarGraph':
        return (
          <BarLineChart
            ariaLabel={label}
            height={height}
            series={[t('Total')]}
            colors={[seriesPalette[0]]}
            showLabels={display.labels}
            bars={rows.map(r => ({
              label: r.name,
              series: t('Total'),
              value: r.total,
            }))}
            onSelectLabel={
              onDrill
                ? name => {
                    const row = byName(name);
                    if (row) onDrill(row);
                  }
                : undefined
            }
          />
        );
      case 'AreaGraph':
        return (
          <LineSeriesChart
            ariaLabel={label}
            height={height}
            area
            series={[t('Total')]}
            colors={[seriesPalette[0]]}
            points={periods.map((p, i) => ({
              x: p.label,
              series: t('Total'),
              value: rows.reduce((s, r) => s + r.byMonth[i], 0),
            }))}
            onSelectX={
              onDrill
                ? x => {
                    const p = periodOf(x);
                    if (p) onDrill(undefined, p.key);
                  }
                : undefined
            }
          />
        );
      case 'StackedBarGraph':
        return (
          <BarLineChart
            showLabels={display.labels}
            ariaLabel={label}
            height={height}
            series={rows.map(r => r.name)}
            colors={rows.map((_, i) => color(i))}
            bars={periods.flatMap((p, pi) =>
              rows.map(r => ({
                label: p.label,
                series: r.name,
                value: r.byMonth[pi],
              })),
            )}
            onSelectLabel={
              onDrill
                ? (x, series) => onDrill(byName(series), periodOf(x)?.key)
                : undefined
            }
          />
        );
      case 'LineGraph':
        return (
          <LineSeriesChart
            ariaLabel={label}
            height={height}
            series={
              report.showTrendLines
                ? [...rows.map(r => r.name), t('Trend')]
                : rows.map(r => r.name)
            }
            colors={
              report.showTrendLines
                ? [...rows.map((_, i) => color(i)), '#8d8d86']
                : rows.map((_, i) => color(i))
            }
            points={[
              ...periods.flatMap((p, pi) =>
                rows.map(r => ({
                  x: p.label,
                  series: r.name,
                  value: r.byMonth[pi],
                })),
              ),
              ...(report.showTrendLines
                ? trendLine(
                    periods.map((_, pi) =>
                      rows.reduce((n, r) => n + r.byMonth[pi], 0),
                    ),
                  ).map((value, pi) => ({
                    x: periods[pi].label,
                    series: t('Trend'),
                    value,
                  }))
                : []),
            ]}
            onSelectX={
              onDrill
                ? (x, series) => onDrill(byName(series), periodOf(x)?.key)
                : undefined
            }
          />
        );
      default:
        return (
          <CustomReportTable
            report={report}
            rows={rows}
            periods={periods}
            onDrill={onDrill}
          />
        );
    }
  })();
  const multiSeries =
    report.graphType === 'StackedBarGraph' || report.graphType === 'LineGraph';
  return (
    <div className="space-y-3">
      {display.summary && !compact && (
        <div className="flex items-baseline gap-2">
          <span className="text-[13px] text-ink-muted">
            <Trans>Total</Trans>
          </span>
          <span className="privacy-blur text-2xl font-bold tabular-nums">
            {formatMoney(total)}
          </span>
        </div>
      )}
      {graph}
      {display.legend && multiSeries && !compact && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
          {rows.map((r, i) => (
            <li key={r.key} className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[3px]"
                style={{ background: color(i) }}
              />
              {r.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Group totals in row order (rows are already grouped). */
function groupsOf(rows: ReportRow[]) {
  const out: Array<{ id: string; name: string; total: number }> = [];
  for (const r of rows) {
    const id = r.group?.id ?? '';
    let g = out.find(x => x.id === id);
    if (!g) {
      g = { id, name: r.group?.name ?? r.name, total: 0 };
      out.push(g);
    }
    g.total += Math.abs(r.total);
  }
  return out;
}
