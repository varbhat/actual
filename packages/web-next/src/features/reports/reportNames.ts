import type { CustomReportEntity } from '@actual-app/core/types/models';

import type { GroupBy } from './queries';

/** Actual's custom-report "Split" values → transaction field. */
export const GROUP_BY_FIELD: Record<string, GroupBy> = {
  Category: 'category',
  Group: 'category.group',
  // Category+Group: category rows, drawn inside their groups.
  CategoryGroup: 'category',
  Payee: 'payee',
  Account: 'account',
  Tag: 'notes',
};

export type BalanceKind =
  | 'payment'
  | 'deposit'
  | 'net'
  | 'netPayment'
  | 'netDeposit'
  | 'budgeted';

export function balanceKind(
  r: Pick<CustomReportEntity, 'balanceType'>,
): BalanceKind {
  switch (r.balanceType) {
    case 'Deposit':
      return 'deposit';
    case 'Payment':
      return 'payment';
    case 'Net Payment':
      return 'netPayment';
    case 'Net Deposit':
      return 'netDeposit';
    case 'Budgeted':
      return 'budgeted';
    default:
      return 'net';
  }
}

/** Route for the full report behind a widget type. */
export const REPORT_PATH: Partial<Record<string, string>> = {
  'net-worth-card': '/reports/net-worth',
  'cash-flow-card': '/reports/cash-flow',
  'spending-card': '/reports/spending',
  'summary-card': '/reports/summary',
  'calendar-card': '/reports/calendar',
  'custom-report': '/reports/custom',
  'age-of-money-card': '/reports/age-of-money',
  'crossover-card': '/reports/crossover',
  'balance-forecast-card': '/reports/balance-forecast',
  'budget-analysis-card': '/reports/budget-analysis',
  'sankey-card': '/reports/sankey',
  'formula-card': '/reports/formula',
  'monte-carlo-card': '/reports/monte-carlo',
};
