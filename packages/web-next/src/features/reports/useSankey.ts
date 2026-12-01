// Sankey data: fetches the rows desktop-client's sankey-spreadsheet.ts reads
// (transactions per category / account / payee, transfers, or budget months)
// and turns them into the base graph. Grouping, sorting and layer trimming
// happen per render in buildSankeyData (sankeyGraph.ts).
import * as monthUtils from '@actual-app/core/shared/months';
import type {
  CategoryGroupEntity,
  RuleConditionEntity,
} from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { q, runQuery, send } from '#lib/backend';
import { useCategories } from '#lib/data';

import type { MonthRange } from './range';
import {
  aggregateCategoryData,
  aggregateTransferPairs,
  createBudgetGraph,
  createTransactionsGraph,
  filterCategoryGroups,
} from './sankeyGraph';
import type {
  AggregatedBudget,
  BudgetMonthGroup,
  BudgetMonthResponse,
  CategoryEntry,
  Graph,
  GraphMode,
  TransferEntry,
} from './sankeyGraph';
import type { ReportFilter } from './useReportData';

export type SankeyGraphOptions = {
  mode: GraphMode;
  /** Spent view: net all accounts into one "Income" node. */
  groupAccounts: boolean;
  /** Spent view: add on-budget transfers between accounts. */
  showTransfers: boolean;
};

/** The ungrouped Sankey graph for a month range (desktop's base graph). */
export function useSankeyGraph(
  range: MonthRange | null,
  filter: ReportFilter,
  { mode, groupAccounts, showTransfers }: SankeyGraphOptions,
) {
  const { data: cats } = useCategories();
  const groups = (cats?.grouped ?? []) as CategoryGroupEntity[];
  return useQuery({
    queryKey: [
      'transactions',
      'accounts',
      'payees',
      'categories',
      'category_groups',
      'zero_budgets',
      'reflect_budgets',
      'report',
      'sankey',
      range,
      filter.conditions,
      filter.conditionsOp,
      mode,
      groupAccounts,
      showTransfers,
      cats?.list.length,
    ],
    enabled: !!range && !!cats,
    // Keep the last graph on screen while options change.
    placeholderData: previous => previous,
    queryFn: async (): Promise<Graph> => {
      const start = monthUtils.getMonth(range!.start);
      const end = monthUtils.getMonth(range!.end);
      const conditions = filter.conditions ?? [];
      const conditionsOp = filter.conditionsOp ?? 'and';
      if (mode === 'budgeted') {
        const { data, aggregated } = await fetchBudget(
          start,
          end,
          conditions,
          conditionsOp,
        );
        return createBudgetGraph(data, aggregated);
      }
      const opKey = conditionsOp === 'or' ? '$or' : '$and';
      const filters = await filtersFor(conditions);
      const [data, transfers] = await Promise.all([
        fetchCategoryData(groups, opKey, filters, start, end, groupAccounts),
        showTransfers
          ? fetchTransferData(opKey, filters, start, end)
          : Promise.resolve([]),
      ]);
      return createTransactionsGraph(data, transfers, groupAccounts);
    },
  });
}

async function filtersFor(conditions: RuleConditionEntity[]) {
  if (!conditions.length) return [];
  const { filters } = (await send('make-filters-from-conditions', {
    conditions: conditions.filter(
      c => !(c as { customName?: string }).customName,
    ),
  })) as { filters: unknown[] };
  return filters;
}

function monthBounds(start: string, end: string) {
  return {
    $and: [
      { date: { $gte: monthUtils.firstDayOfMonth(start) } },
      { date: { $lte: monthUtils.lastDayOfMonth(end) } },
    ],
  };
}

/** Sum per category, account and payee (desktop's fetchCategoryData). */
async function fetchCategoryData(
  groups: CategoryGroupEntity[],
  opKey: string,
  filters: unknown[],
  start: string,
  end: string,
  groupAccounts: boolean,
): Promise<CategoryEntry[]> {
  type Row = {
    categoryId?: string;
    accountId?: string;
    accountName?: string;
    payeeId?: string;
    payeeName?: string;
    amount?: number;
  };
  const rows = await runQuery<Row[]>(
    q('transactions')
      .filter({ [opKey]: filters })
      .filter(monthBounds(start, end))
      .filter({ category: { $ne: null } })
      .groupBy([{ $id: '$category' }, { $id: '$account' }, { $id: '$payee' }])
      .select([
        { categoryId: { $id: '$category.id' } },
        { accountId: { $id: '$account.id' } },
        { accountName: { $id: '$account.name' } },
        { amount: { $sum: '$amount' } },
        { payeeId: { $id: '$payee.id' } },
        { payeeName: { $id: '$payee.name' } },
      ]),
  );
  const byCategory = new Map<string, Row[]>();
  for (const row of rows) {
    if (!row.categoryId) continue;
    const list = byCategory.get(row.categoryId) ?? [];
    list.push(row);
    byCategory.set(row.categoryId, list);
  }
  // Same order as desktop: budget order of groups and categories.
  const entries = groups.flatMap(group =>
    (group.categories ?? []).flatMap(category =>
      (byCategory.get(category.id) ?? []).map(
        row =>
          ({
            categoryGroup: group.name,
            categoryGroupId: group.id,
            category: category.name,
            categoryId: category.id,
            value: Math.abs(row.amount ?? 0),
            isIncome: group.is_income ?? false,
            isNegative: row.amount !== undefined && row.amount < 0,
            accountName: row.accountName ?? '',
            accountId: row.accountId ?? '',
            payeeName: row.payeeName ?? '',
            payeeId: row.payeeId ?? '',
          }) satisfies CategoryEntry,
      ),
    ),
  );
  return aggregateCategoryData(entries, groupAccounts);
}

/** On-budget transfer pairs in the range (desktop's fetchTransferData). */
async function fetchTransferData(
  opKey: string,
  filters: unknown[],
  start: string,
  end: string,
) {
  const rows = await runQuery<Array<Partial<TransferEntry>>>(
    q('transactions')
      .filter({ [opKey]: filters })
      .filter(monthBounds(start, end))
      .filter({ transfer_id: { $ne: null }, 'account.offbudget': false })
      .select([
        { id: 'id' },
        { amount: 'amount' },
        { accountId: { $id: '$account.id' } },
        { accountName: { $id: '$account.name' } },
        { transfer_id: 'transfer_id' },
      ]),
  );
  return aggregateTransferPairs(
    rows.map(row => ({
      id: row.id ?? '',
      amount: row.amount ?? 0,
      accountId: row.accountId ?? '',
      accountName: row.accountName ?? '',
      transfer_id: row.transfer_id ?? '',
    })),
  );
}

/** Budget months summed over the range (desktop's createBudgetSpreadsheet). */
async function fetchBudget(
  start: string,
  end: string,
  conditions: RuleConditionEntity[],
  conditionsOp: 'and' | 'or',
): Promise<{ data: CategoryEntry[]; aggregated: AggregatedBudget }> {
  // api/budget-month rejects months outside the budget's bounds.
  const bounds = (await send('get-budget-bounds')) as {
    start: string;
    end: string;
  };
  const clamp = (m: string) =>
    m < bounds.start ? bounds.start : m > bounds.end ? bounds.end : m;
  const from = clamp(start);
  const to = clamp(end);
  const months = to !== from ? monthUtils.rangeInclusive(from, to) : [from];
  const budgetMonth = (month: string) =>
    send('api/budget-month', {
      month,
    }) as unknown as Promise<BudgetMonthResponse>;
  const responses = await Promise.all(months.map(budgetMonth));

  const acc = {
    toBudget: 0,
    fromPreviousMonth: 0,
    lastMonthOverspent: 0,
    categoryGroupsMap: new Map<string, BudgetMonthGroup>(),
  };
  responses.forEach((response, index) => {
    if (index === responses.length - 1) acc.toBudget = response.toBudget;
    if (index === 0) acc.fromPreviousMonth = response.fromLastMonth;
    acc.lastMonthOverspent += response.lastMonthOverspent;
    for (const group of response.categoryGroups) {
      const existing = acc.categoryGroupsMap.get(group.id);
      if (!existing) {
        acc.categoryGroupsMap.set(group.id, {
          ...group,
          categories: group.categories.map(cat => ({ ...cat })),
        });
        continue;
      }
      for (const cat of group.categories) {
        const known = existing.categories.find(c => c.id === cat.id);
        if (!known) {
          existing.categories.push({ ...cat });
          continue;
        }
        known.budgeted = (known.budgeted ?? 0) + (cat.budgeted ?? 0);
        known.spent = (known.spent ?? 0) + (cat.spent ?? 0);
        known.balance = (known.balance ?? 0) + (cat.balance ?? 0);
        known.received = (known.received ?? 0) + (cat.received ?? 0);
      }
    }
  });

  const data: CategoryEntry[] = filterCategoryGroups(
    Array.from(acc.categoryGroupsMap.values()),
    conditions,
    conditionsOp,
  )
    .flatMap(group =>
      group.categories.map(cat => {
        const value = group.is_income
          ? (cat.received ?? 0)
          : (cat.budgeted ?? 0);
        return {
          categoryGroup: group.name,
          categoryGroupId: group.id,
          category: cat.name,
          categoryId: cat.id,
          isIncome: group.is_income,
          isNegative: value < 0,
          value,
        };
      }),
    )
    .filter(entry => entry.value !== 0);

  const next = monthUtils.nextMonth(to);
  const nextFromLastMonth =
    next <= bounds.end ? ((await budgetMonth(next)).fromLastMonth ?? 0) : 0;

  return {
    data,
    aggregated: {
      toBudget: acc.toBudget,
      forNextMonth: nextFromLastMonth - acc.toBudget,
      fromPreviousMonth: acc.fromPreviousMonth,
      lastMonthOverspent: acc.lastMonthOverspent,
      categoryGroupsMap: acc.categoryGroupsMap,
      startMonth: from,
      endMonth: to,
    },
  };
}
