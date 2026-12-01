import { Trans, useTranslation } from 'react-i18next';

import type { SankeyWidget } from '@actual-app/core/types/models';
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  ChevronRight,
  Layers,
  List,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';

import { SankeyChart } from '#components/charts/SankeyChart';
import { FilterBar } from '#components/filters/FilterBar';
import { Button } from '#components/ui/Button';
import { Menu } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { Segmented } from '#components/ui/Segmented';
import { Tooltip } from '#components/ui/Tooltip';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import {
  buildSankeyData,
  getDefaultLayerRange,
  getLayerMenuItems,
  GraphLayers,
  normalizeLayerRange,
  TOP_N_OPTIONS,
  topNNodes,
} from '#features/reports/sankeyGraph';
import type {
  GraphLayer,
  LayerDirection,
  SortMode,
} from '#features/reports/sankeyGraph';
import { useRange } from '#features/reports/useReportData';
import { useSankeyGraph } from '#features/reports/useSankey';
import { useWidgetState } from '#features/reports/useWidgetState';
import { useCategories } from '#lib/data';
import { mapField } from '#lib/rule-names';

type Meta = NonNullable<SankeyWidget['meta']>;

const CHART_HEIGHT = 560;
const pill =
  'inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 text-[13px] font-semibold text-primary hover:bg-primary-soft-hover';

export function SankeyReport({ widgetId }: { widgetId?: string }) {
  const { t, i18n } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    mode: 'spent',
    topNcategories: 15,
    categorySort: 'per-group',
    conditions: [],
    conditionsOp: 'and',
  });
  const { data: earliest = '' } = useEarliestMonth();
  const { data: cats } = useCategories();
  const range = useRange(meta.timeFrame, 1);
  const mode = meta.mode ?? 'spent';
  const topNcategories = meta.topNcategories ?? 15;
  const categorySort: SortMode = meta.categorySort ?? 'per-group';
  const layers = normalizeLayerRange(mode, {
    from: meta.layerFrom,
    to: meta.layerTo,
  });
  const { data: baseGraph } = useSankeyGraph(range, meta, {
    mode,
    groupAccounts: meta.groupAccounts ?? false,
    showTransfers: meta.showTransfers ?? false,
  });
  const data = baseGraph
    ? buildSankeyData(
        baseGraph,
        Math.min(topNcategories, topNNodes(CHART_HEIGHT)),
        cats?.grouped ?? [],
        categorySort,
        layers.from,
        layers.to,
      )
    : null;

  const layerLabels: Record<GraphLayer, string> = {
    [GraphLayers.IncomePayee]: t('Payee'),
    [GraphLayers.IncomeCategory]: t('Income category'),
    [GraphLayers.Account]: t('Account'),
    [GraphLayers.Budget]: t('Budget'),
    [GraphLayers.CategoryGroup]: t('Category group'),
    [GraphLayers.Category]: t('Category'),
  };
  const sortLabels: Record<SortMode, string> = {
    'per-group': t('Sort per group'),
    global: t('Sort all'),
    'budget-order': t('Sort as budget'),
  };
  const showUpTo = (n: number) =>
    t('Show up to {{n}}', { n: n === 1e5 ? t('All') : String(n) });
  const changeLayer = (direction: LayerDirection, layer: GraphLayer) => {
    const next = normalizeLayerRange(
      mode,
      direction === 'from'
        ? { ...layers, from: layer }
        : { ...layers, to: layer },
      direction,
    );
    update({ layerFrom: next.from, layerTo: next.to });
  };
  const setMode = (next: 'spent' | 'budgeted') => {
    const nextLayers = normalizeLayerRange(next, layers);
    update({ mode: next, layerFrom: nextLayers.from, layerTo: nextLayers.to });
  };

  // Budget months can only be narrowed by category and category group.
  const ignoredFields =
    mode === 'budgeted'
      ? [
          ...new Set(
            (meta.conditions ?? [])
              .filter(
                c => c.field !== 'category' && c.field !== 'category_group',
              )
              .map(c => mapField(c.field)),
          ),
        ]
      : [];
  const ignoredList = new Intl.ListFormat(i18n.language, {
    type: 'conjunction',
  }).format(ignoredFields);

  const toggle = (on: boolean) =>
    on ? <Check className="size-4" /> : <span className="size-4" />;

  return (
    <ReportShell
      title={meta.name || t('Sankey')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <RangePicker
            value={meta.timeFrame}
            range={range}
            earliest={earliest}
            onChange={timeFrame => update({ timeFrame })}
          />
          <FilterBar
            conditions={meta.conditions ?? []}
            conditionsOp={meta.conditionsOp ?? 'and'}
            onChange={(conditions, conditionsOp) =>
              update({ conditions, conditionsOp })
            }
          />
          <Menu
            width={180}
            target={
              <button
                type="button"
                className={pill}
                aria-label={t('Change category limit')}
              >
                <List className="size-4" />
                {showUpTo(topNcategories)}
                <ChevronDown className="size-3.5" />
              </button>
            }
          >
            {TOP_N_OPTIONS.map(n => (
              <MenuItem
                key={n}
                icon={toggle(n === topNcategories)}
                onClick={() => update({ topNcategories: n })}
              >
                {showUpTo(n)}
              </MenuItem>
            ))}
          </Menu>
          <Menu
            width={180}
            target={
              <button
                type="button"
                className={pill}
                aria-label={t('Change category sort order')}
              >
                <ArrowDownUp className="size-4" />
                {sortLabels[categorySort]}
                <ChevronDown className="size-3.5" />
              </button>
            }
          >
            {(['per-group', 'global', 'budget-order'] as const).map(s => (
              <MenuItem
                key={s}
                icon={toggle(s === categorySort)}
                onClick={() => update({ categorySort: s })}
              >
                {sortLabels[s]}
              </MenuItem>
            ))}
          </Menu>
          <div className="inline-flex h-8 items-center gap-0.5 rounded-lg bg-primary-soft pl-2.5 text-[13px] font-semibold text-primary">
            <Layers className="size-4" aria-hidden />
            {(['from', 'to'] as const).map(direction => (
              <span key={direction} className="inline-flex items-center">
                {direction === 'to' && (
                  <ChevronRight className="size-3.5" aria-hidden />
                )}
                <Menu
                  width={180}
                  target={
                    <button
                      type="button"
                      className="h-8 rounded-md px-1.5 hover:bg-primary-soft-hover"
                      aria-label={t('Change layer {{direction}}', {
                        direction: direction === 'from' ? t('from') : t('to'),
                      })}
                    >
                      {layerLabels[layers[direction]]}
                    </button>
                  }
                >
                  {getLayerMenuItems(
                    mode,
                    direction,
                    direction === 'from' ? layers.to : layers.from,
                  ).map(layer => (
                    <MenuItem
                      key={layer}
                      icon={toggle(layer === layers[direction])}
                      onClick={() => changeLayer(direction, layer)}
                    >
                      {layerLabels[layer]}
                    </MenuItem>
                  ))}
                </Menu>
              </span>
            ))}
            <Tooltip label={t('Reset layers')}>
              <button
                type="button"
                aria-label={t('Reset layers')}

                onClick={() => {
                  const reset = getDefaultLayerRange(mode);
                  update({ layerFrom: reset.from, layerTo: reset.to });
                }}
                className="h-8 rounded-r-lg px-2 hover:bg-primary-soft-hover"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </Tooltip>
          </div>
        </>
      }
      actions={
        <>
          <Segmented
            label={t('Mode')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'spent', label: t('Spent') },
              { value: 'budgeted', label: t('Budgeted') },
            ]}
          />
          <Menu
            position="bottom-end"
            width={260}
            target={
              <Button size="sm" icon={<SlidersHorizontal className="size-4" />}>
                <Trans>Options</Trans>
              </Button>
            }
          >
            <MenuItem
              icon={toggle(meta.showPercentages ?? false)}
              onClick={() =>
                update({ showPercentages: !(meta.showPercentages ?? false) })
              }
            >
              <Trans>Show as percentages</Trans>
            </MenuItem>
            <MenuItem
              icon={toggle(meta.groupAccounts ?? false)}
              onClick={() =>
                update({ groupAccounts: !(meta.groupAccounts ?? false) })
              }
            >
              <Trans>Group accounts in Spent view</Trans>
            </MenuItem>
            <MenuItem
              icon={toggle(meta.showTransfers ?? false)}
              onClick={() =>
                update({ showTransfers: !(meta.showTransfers ?? false) })
              }
            >
              <Trans>Show transfers in Spent view</Trans>
            </MenuItem>
          </Menu>
        </>
      }
    >
      <Card>
        {data && data.links.length ? (
          <div className="-mx-2 overflow-x-auto">
            <div className="min-w-[640px] px-2">
              <SankeyChart
                data={data}
                ariaLabel={t('Sankey')}
                height={CHART_HEIGHT}
                showPercentages={meta.showPercentages ?? false}
              />
            </div>
          </div>
        ) : (
          <p className="py-16 text-center text-ink-muted">
            {!baseGraph
              ? '…'
              : mode === 'budgeted'
                ? t(
                    'No data available for this period. Try budgeting categories or selecting a different period.',
                  )
                : t(
                    'No data available for this period. Try adding transactions or selecting a different period.',
                  )}
          </p>
        )}
        {ignoredFields.length > 0 && (
          <p className="mt-3 rounded-lg bg-underfunded-bg px-3 py-2 text-[13px] text-underfunded-ink">
            <Trans>
              Filters on <strong>{ignoredList}</strong> are ignored in{' '}
              <strong>Budgeted</strong> mode.
            </Trans>
          </p>
        )}
      </Card>
      <Card>
        <h2 className="mb-1 font-bold">
          <Trans>What is a Sankey plot?</Trans>
        </h2>
        <div className="space-y-2 text-[13px] text-ink-muted">
          <p>
            <Trans>
              A Sankey plot visualizes the flow of quantities between multiple
              categories, emphasizing the distribution and proportional
              relationships of data streams.
            </Trans>
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <Trans>
                <strong>Spent:</strong> Displays actual spending by category
                from transactions.
              </Trans>
            </li>
            <li>
              <Trans>
                <strong>Budgeted:</strong> Shows how your budget is allocated
                across categories.
              </Trans>
            </li>
          </ul>
          <p>
            <Trans>
              <strong>Disclaimer:</strong> A Sankey chart cannot directly
              represent negative numbers. In some cases, such as when funds are
              reallocated from categories with negative budgeting (e.g. using
              savings to cover overspending), the chart structure may differ
              from the main budget overview. As a result, some category totals
              and flows in this diagram may not exactly match the summary
              figures elsewhere in the app.
            </Trans>
          </p>
        </div>
      </Card>
    </ReportShell>
  );
}
