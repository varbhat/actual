import { useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';
import { extractTagsFromText } from '@actual-app/core/shared/tags';
import type {
  CustomReportEntity,
  RuleConditionEntity,
} from '@actual-app/core/types/models';
import { useQueries } from '@tanstack/react-query';

import { useNameLookups } from '#features/rules/useNameLookups';
import { useTags } from '#features/tags/lib';
import { budgetMonthQuery, useBudgetType } from '#lib/budget';
import { useCategories } from '#lib/data';
import { useSyncedPref } from '#lib/prefs';

import { reportInterval } from './customReport';
import { bucketOf, periodsFor } from './periods';
import type { Period } from './periods';
import type { MonthRange } from './range';
import { balanceKind, GROUP_BY_FIELD } from './reportNames';
import { buildReportRows } from './reportRows';
import type { ReportRow } from './reportRows';
import { useBreakdownByMonth } from './useReportData';

const SPLIT_KIND = {
  category: 'category',
  'category.group': 'group',
  payee: 'payee',
  account: 'account',
  notes: 'tag',
} as const;

/** Whether a category/group passes the report's simple category filters. */
function matchesCategoryConditions(
  cat: { id: string; group: string },
  conditions: RuleConditionEntity[],
  op: 'and' | 'or',
) {
  const relevant = conditions.filter(
    c =>
      !c.customName &&
      (c.field === 'category' || c.field === 'category_group') &&
      ['is', 'isNot', 'oneOf', 'notOneOf'].includes(c.op),
  );
  if (!relevant.length) return true;
  const test = (c: RuleConditionEntity) => {
    const key = c.field === 'category_group' ? cat.group : cat.id;
    const v = c.value as unknown;
    switch (c.op) {
      case 'is':
        return key === v;
      case 'isNot':
        return key !== v;
      case 'oneOf':
        return Array.isArray(v) && v.includes(key);
      default:
        return Array.isArray(v) && !v.includes(key);
    }
  };
  return op === 'or' ? relevant.some(test) : relevant.every(test);
}

/** Rows for a custom report: one per split key, with per-interval values. */
export function useCustomReportRows(
  report: CustomReportEntity,
  range: MonthRange | null,
): { rows: ReportRow[]; periods: Period[] } {
  const { t } = useTranslation();
  const names = useNameLookups();
  const { data: cats } = useCategories();
  const budgetType = useBudgetType();
  const groupBy = GROUP_BY_FIELD[report.groupBy] ?? 'category';
  const { data: tags = [] } = useTags();
  const knownTags = new Set(tags.map(x => x.tag));
  const [firstDay] = useSyncedPref('firstDayOfWeekIdx');
  const interval = reportInterval(report);
  const kind = balanceKind(report);
  const scope =
    report.tagScope?.mode === 'selected'
      ? new Set(report.tagScope.tagIds)
      : null;
  const tagNames = scope
    ? tags.filter(x => scope.has(x.id)).map(x => x.tag)
    : undefined;
  const { data = [] } = useBreakdownByMonth(
    range,
    tagNames ? { ...report, tagNames } : report,
    groupBy,
    report.showOffBudget,
    interval,
    kind === 'payment' ? 'payment' : kind === 'deposit' ? 'deposit' : undefined,
    kind !== 'budgeted',
  );
  const budgetMonths =
    kind === 'budgeted' && range
      ? monthUtils.rangeInclusive(
          range.start.slice(0, 7),
          range.end.slice(0, 7),
        )
      : [];
  const sheets = useQueries({
    queries: budgetMonths.map(m => budgetMonthQuery(budgetType, m)),
  });
  if (!range) return { rows: [], periods: [] };

  const periods = periodsFor(range, interval, firstDay);
  const groups = cats?.grouped ?? [];
  const hidden = new Set(
    (cats?.list ?? []).filter(c => c.hidden).map(c => c.id),
  );
  const order = new Map<string, number>();
  groups.forEach((g, gi) => {
    order.set(g.id, gi * 1000);
    (g.categories ?? []).forEach((c, ci) =>
      order.set(c.id, gi * 1000 + ci + 1),
    );
  });
  const groupById = new Map(groups.map(g => [g.id, g]));

  let rowsData = data;
  if (kind === 'budgeted') {
    // Budgeted amounts per expense category and month (desktop fetchBudgetData).
    const periodValue = (month: string) =>
      interval === 'Yearly'
        ? month.slice(0, 4)
        : interval === 'Daily' || interval === 'Weekly'
          ? month + '-01'
          : month;
    rowsData = [];
    sheets.forEach((s, i) => {
      if (!s.data) return;
      for (const cat of cats?.list ?? []) {
        if (cat.is_income) continue;
        if (
          !matchesCategoryConditions(
            { id: cat.id, group: cat.group },
            report.conditions ?? [],
            report.conditionsOp ?? 'and',
          )
        ) {
          continue;
        }
        const amount = s.data.get(`budget-${cat.id}`);
        if (!amount) continue;
        const id =
          groupBy === 'category'
            ? cat.id
            : groupBy === 'category.group'
              ? cat.group
              : null;
        if (!id) continue;
        rowsData.push({ id, month: periodValue(budgetMonths[i]), amount });
      }
    });
  }

  return buildReportRows({
    data: rowsData,
    periods,
    bucket: v => bucketOf(v, interval, firstDay),
    kind,
    split: SPLIT_KIND[groupBy],
    name: id =>
      !id
        ? groupBy === 'payee'
          ? t('No payee')
          : t('Uncategorized')
        : groupBy === 'payee'
          ? names.payee(id)
          : groupBy === 'account'
            ? names.account(id)
            : groupBy === 'category.group'
              ? names.group(id)
              : names.category(id),
    tagsOf: notes =>
      extractTagsFromText(notes).filter(tag => knownTags.has(tag)),
    untaggedName: t('Untagged'),
    groupOf:
      report.groupBy === 'CategoryGroup'
        ? id => {
            const g = groupById.get(
              cats?.list.find(c => c.id === id)?.group ?? '',
            );
            return g ? { id: g.id, name: g.name } : undefined;
          }
        : undefined,
    hidden,
    showHiddenCategories: report.showHiddenCategories,
    showUncategorized: report.showUncategorized,
    showEmpty: report.showEmpty,
    sortBy: report.sortBy ?? 'desc',
    order,
    trimIntervals: report.mode === 'time' && report.trimIntervals,
  });
}
