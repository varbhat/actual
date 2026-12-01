import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CustomReportEntity } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { Segmented } from '#components/ui/Segmented';
import { useTags } from '#features/tags/lib';
import { useCategories } from '#lib/data';

import { CheckList } from './CheckList';
import {
  balanceTypesFor,
  canSelectCategories,
  GRAPH_TYPES,
  LIVE_RANGES,
  selectedCategoryIds,
  splitsFor,
  withSelectedCategories,
} from './customReport';
import type { ReportInterval } from './customReport';
import type { MonthRange } from './range';

// Values are Actual's stored keys; only the labels are translated.
const INTERVALS: ReportInterval[] = [
  'Daily',
  'Weekly',
  'Monthly',
  'Quarterly',
  'Yearly',
];

export type ReportDisplay = {
  legend: boolean;
  summary: boolean;
  labels: boolean;
};

export function CustomReportSidebar({
  report,
  range,
  onChange,
  display,
  onDisplay,
}: {
  report: CustomReportEntity;
  /** Resolved day bounds (prefill for a static range). */
  range: MonthRange | null;
  onChange: (patch: Partial<CustomReportEntity>) => void;
  display: ReportDisplay;
  onDisplay: (d: ReportDisplay) => void;
}) {
  const { t } = useTranslation();
  const { data: tags = [] } = useTags();
  const { data: cats } = useCategories();
  const scope = report.tagScope ?? { mode: 'all' as const };
  const select =
    'h-8 w-full rounded-lg border border-line-strong bg-canvas px-2 text-[13px]';
  const labels: Record<string, string> = {
    DonutGraph: t('Donut'),
    BarGraph: t('Bar'),
    AreaGraph: t('Area'),
    StackedBarGraph: t('Stacked bar'),
    LineGraph: t('Line'),
    TableGraph: t('Table'),
    Category: t('Category'),
    Group: t('Group'),
    CategoryGroup: t('Category+Group'),
    Payee: t('Payee'),
    Account: t('Account'),
    Tag: t('Tag'),
    Interval: t('Interval'),
    Daily: t('Daily'),
    Weekly: t('Weekly'),
    Monthly: t('Monthly'),
    Quarterly: t('Quarterly'),
    Yearly: t('Yearly'),
    Payment: t('Payment'),
    Deposit: t('Deposit'),
    Net: t('Net'),
    'Net Payment': t('Net Payment'),
    'Net Deposit': t('Net Deposit'),
    Budgeted: t('Budgeted'),
    'This week': t('This week'),
    'Last week': t('Last week'),
    'This month': t('This month'),
    'Last month': t('Last month'),
    'Current quarter': t('Current quarter'),
    'Previous quarter': t('Previous quarter'),
    'Last 30 days': t('Last 30 days'),
    'Last 3 months': t('Last 3 months'),
    'Last 6 months': t('Last 6 months'),
    'Last 12 months': t('Last 12 months'),
    'Year to date': t('Year to date'),
    'Last year': t('Last year'),
    'Prior year to date': t('Prior year to date'),
    'All time': t('All time'),
  };
  const mode = report.mode === 'time' ? 'time' : 'total';
  const interval = (report.interval || 'Monthly') as ReportInterval;
  const live = LIVE_RANGES.find(x => x.key === report.dateRange);
  const categoryItems = (cats?.grouped ?? [])
    .filter(g => report.showHiddenCategories || !g.hidden)
    .flatMap(g =>
      (g.categories ?? [])
        .filter(c => report.showHiddenCategories || !c.hidden)
        .map(c => ({ id: c.id, name: `${g.name} › ${c.name}` })),
    );
  const allCategoryIds = (cats?.list ?? []).map(c => c.id);
  const conditions = report.conditions ?? [];
  const row = (label: string, control: ReactNode) => (
    <label className="block space-y-1">
      <span className="block text-[12px] font-semibold text-ink-muted">
        {label}
      </span>
      {control}
    </label>
  );
  const options = (values: readonly string[]) =>
    values.map(v => (
      <option key={v} value={v}>
        {labels[v] ?? v}
      </option>
    ));
  const check = (
    key: keyof CustomReportEntity,
    label: string,
    disabled = false,
  ) => (
    <label
      key={key}
      className={cn(
        'flex items-center gap-2 text-[13px]',
        disabled && 'opacity-50',
      )}
    >
      <input
        type="checkbox"
        checked={!!report[key]}
        disabled={disabled}
        onChange={e => onChange({ [key]: e.target.checked })}
        className="size-4 accent-[var(--color-primary)]"
      />
      {label}
    </label>
  );
  const segment = (
    value: string,
    items: Array<[string, string]>,
    onPick: (v: string) => void,
    aria: string,
  ) => (
    <Segmented
      value={value}
      onChange={onPick}
      label={aria}
      fullWidth
      options={items.map(([v, label]) => ({ value: v, label }))}
    />
  );
  return (
    <div className="space-y-3">
      {segment(
        mode,
        [
          ['total', t('Total')],
          ['time', t('Time')],
        ],
        m => onChange({ mode: m }),
        t('Mode'),
      )}
      {row(
        t('Split'),
        <select
          className={select}
          value={report.groupBy}
          onChange={e => onChange({ groupBy: e.target.value })}
        >
          {options(splitsFor(mode, report.graphType))}
        </select>,
      )}
      {row(
        t('Type'),
        <select
          className={select}
          value={report.balanceType}
          onChange={e => onChange({ balanceType: e.target.value })}
        >
          {options(balanceTypesFor(mode, report.graphType))}
        </select>,
      )}
      {row(
        t('Graph'),
        <select
          className={select}
          value={report.graphType}
          onChange={e => onChange({ graphType: e.target.value })}
        >
          {options(GRAPH_TYPES[mode])}
        </select>,
      )}
      {row(
        t('Interval'),
        <select
          className={select}
          value={interval}
          onChange={e => onChange({ interval: e.target.value })}
        >
          {options(INTERVALS)}
        </select>,
      )}
      {row(
        t('Sort'),
        <select
          className={select}
          value={report.sortBy ?? 'desc'}
          onChange={e =>
            onChange({ sortBy: e.target.value as CustomReportEntity['sortBy'] })
          }
        >
          <option value="desc">
            <Trans>Descending</Trans>
          </option>
          <option value="asc">
            <Trans>Ascending</Trans>
          </option>
          <option value="name">
            <Trans>Name</Trans>
          </option>
          <option value="budget">
            <Trans>Budget</Trans>
          </option>
        </select>,
      )}
      <div className="space-y-2 border-t border-line pt-3">
        <span className="block text-[12px] font-semibold text-ink-muted">
          <Trans>Date range</Trans>
        </span>
        {segment(
          report.isDateStatic ? 'static' : 'live',
          [
            ['live', t('Live')],
            ['static', t('Static')],
          ],
          v =>
            onChange(
              v === 'static'
                ? {
                    isDateStatic: true,
                    startDate: range?.start ?? report.startDate,
                    endDate: range?.end ?? report.endDate,
                  }
                : { isDateStatic: false },
            ),
          t('Date range mode'),
        )}
        {report.isDateStatic ? (
          <div className="grid grid-cols-2 gap-2">
            <DateInput
              aria-label={t('Start date')}
              className={select}
              value={report.startDate.slice(0, 10)}
              max={report.endDate.slice(0, 10)}
              onChange={v => v && onChange({ startDate: v })}
            />
            <DateInput
              aria-label={t('End date')}
              className={select}
              value={report.endDate.slice(0, 10)}
              min={report.startDate.slice(0, 10)}
              onChange={v => v && onChange({ endDate: v })}
            />
          </div>
        ) : (
          <select
            aria-label={t('Date range')}
            className={select}
            value={live ? report.dateRange : ''}
            onChange={e => onChange({ dateRange: e.target.value })}
          >
            {!live && <option value="">{report.dateRange}</option>}
            {options(
              LIVE_RANGES.filter(x => x.intervals.includes(interval)).map(
                x => x.key,
              ),
            )}
          </select>
        )}
        {check(
          'includeCurrentInterval',
          t('Include current interval'),
          report.isDateStatic || !live?.includeCurrent,
        )}
        {mode === 'time' && check('trimIntervals', t('Trim intervals'))}
      </div>
      <div className="space-y-1.5 border-t border-line pt-3">
        {check('showHiddenCategories', t('Show hidden categories'))}
        {check('showEmpty', t('Show empty rows'))}
        {check('showOffBudget', t('Show off budget'))}
        {check('showUncategorized', t('Show uncategorized'))}
        {mode === 'time' &&
          report.graphType === 'LineGraph' &&
          check('showTrendLines', t('Show trend lines'))}
      </div>
      <div className="space-y-1.5 border-t border-line pt-3 text-[13px]">
        <span className="block text-[12px] font-semibold text-ink-muted">
          <Trans>Categories</Trans>
        </span>
        {canSelectCategories(conditions) ? (
          <CheckList
            label={t('categories')}
            items={categoryItems}
            selected={selectedCategoryIds(
              conditions,
              categoryItems.map(c => c.id),
            )}
            onChange={ids =>
              onChange({
                conditions: withSelectedCategories(
                  conditions,
                  ids,
                  allCategoryIds.filter(
                    id => !!categoryItems.find(c => c.id === id),
                  ),
                ),
              })
            }
          />
        ) : (
          <p className="text-[12px] text-ink-muted">
            <Trans>
              Remove active category filters to show the category selector.
            </Trans>
          </p>
        )}
      </div>
      {tags.length > 0 && (
        <div className="space-y-1.5 border-t border-line pt-3 text-[13px]">
          <span className="block text-[12px] font-semibold text-ink-muted">
            <Trans>Tags</Trans>
          </span>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={scope.mode === 'all'}
              onChange={() => onChange({ tagScope: { mode: 'all' } })}
              className="accent-[var(--color-primary)]"
            />
            <Trans>All transactions</Trans>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={scope.mode === 'selected'}
              onChange={() =>
                onChange({
                  tagScope: { mode: 'selected', tagIds: tags.map(x => x.id) },
                })
              }
              className="accent-[var(--color-primary)]"
            />
            <Trans>Only selected tags</Trans>
          </label>
          {scope.mode === 'selected' && (
            <CheckList
              label={t('tags')}
              items={tags.map(x => ({ id: x.id, name: `#${x.tag}` }))}
              selected={scope.tagIds}
              onChange={tagIds =>
                onChange({ tagScope: { mode: 'selected', tagIds } })
              }
            />
          )}
        </div>
      )}
      <div className="space-y-1.5 border-t border-line pt-3 text-[13px]">
        <span className="block text-[12px] font-semibold text-ink-muted">
          <Trans>Display</Trans>
        </span>
        {(['legend', 'summary', 'labels'] as const).map(k => (
          <label key={k} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={display[k]}
              onChange={e => onDisplay({ ...display, [k]: e.target.checked })}
              className="size-4 accent-[var(--color-primary)]"
            />
            {k === 'legend'
              ? t('Show legend')
              : k === 'summary'
                ? t('Show summary')
                : t('Show labels')}
          </label>
        ))}
      </div>
    </div>
  );
}
