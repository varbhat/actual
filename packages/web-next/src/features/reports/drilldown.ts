// Chart → transactions drill-down, like desktop-client's showActivity: the
// report's filters plus the clicked split value and date span, opened in the
// all-accounts register.
import type {
  CustomReportEntity,
  RuleConditionEntity,
} from '@actual-app/core/types/models';

import { balanceKind } from './reportNames';
import type { ReportRow } from './reportRows';

const SPLIT_FIELD: Record<string, string> = {
  Category: 'category',
  CategoryGroup: 'category',
  Group: 'category_group',
  Payee: 'payee',
  Account: 'account',
};

export function drilldownConditions({
  report,
  row,
  start,
  end,
  hiddenCategoryIds,
  offBudgetAccountIds,
}: {
  report: CustomReportEntity;
  /** Clicked split value; undefined for a whole interval. */
  row?: Pick<ReportRow, 'id' | 'tags'>;
  start: string;
  end: string;
  hiddenCategoryIds: string[];
  offBudgetAccountIds: string[];
}): RuleConditionEntity[] {
  const kind = balanceKind(report);
  // Saved custom filters carry non-serialisable query filters; skip them.
  const base = (report.conditions ?? []).filter(c => !c.customName);
  const split: RuleConditionEntity[] = [];
  if (row) {
    if (report.groupBy === 'Tag') {
      if (row.tags?.length) {
        split.push({
          field: 'notes',
          op: 'hasTags',
          value: row.tags.map(tag => `#${tag}`).join(' '),
          type: 'string',
        } as RuleConditionEntity);
      }
    } else if (row.id && SPLIT_FIELD[report.groupBy]) {
      split.push({
        field: SPLIT_FIELD[report.groupBy],
        op: 'is',
        value: row.id,
        type: 'id',
      } as RuleConditionEntity);
    }
  }
  const out = [
    ...base,
    ...split,
    { field: 'date', op: 'gte', value: start, type: 'date' },
    { field: 'date', op: 'lte', value: end, type: 'date' },
  ] as RuleConditionEntity[];
  if (kind === 'payment' || kind === 'deposit') {
    out.push({
      field: 'amount',
      op: 'gte',
      value: 0,
      options: {
        type: 'number',
        inflow: kind === 'deposit',
        outflow: kind === 'payment',
      },
    } as RuleConditionEntity);
  }
  if (hiddenCategoryIds.length && !report.showHiddenCategories) {
    out.push({
      field: 'category',
      op: 'notOneOf',
      value: hiddenCategoryIds,
      type: 'id',
    } as RuleConditionEntity);
  }
  if (offBudgetAccountIds.length && !report.showOffBudget) {
    out.push({
      field: 'account',
      op: 'notOneOf',
      value: offBudgetAccountIds,
      type: 'id',
    } as RuleConditionEntity);
  }
  return out;
}
