import type { TFunction } from 'i18next';

import type { Widget } from '#features/reports/dashboard';

export function widgetTitle(
  w: Widget,
  t: TFunction,
  customName?: string,
): string {
  const named = (w.meta as { name?: string } | null)?.name;
  if (named) return named;
  const defaults: Record<string, string> = {
    'net-worth-card': t('Net worth'),
    'cash-flow-card': t('Cash flow'),
    'spending-card': t('Monthly spending'),
    'summary-card': t('Summary'),
    'calendar-card': t('Calendar'),
    'markdown-card': t('Text'),
    'age-of-money-card': t('Age of money'),
    'crossover-card': t('Crossover point'),
    'budget-analysis-card': t('Budget analysis'),
    'formula-card': t('Formula'),
    'sankey-card': t('Sankey'),
    'balance-forecast-card': t('Balance forecast'),
    'monte-carlo-card': t('Monte Carlo analysis'),
  };
  return customName ?? defaults[w.type] ?? w.type;
}
