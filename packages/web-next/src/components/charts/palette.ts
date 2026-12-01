import { formatMoney } from '#lib/format';

// Chart colors, matched to the app's theme tokens.
export const chartColors = {
  assets: '#545bfe',
  debts: '#e5484d',
  income: '#4c9a1a',
  expense: '#e5484d',
  transfers: '#8d8d86',
  // Theme-aware: SVG presentation attributes and tooltip swatches resolve var().
  line: 'var(--color-chart-line)',
  compare: '#b4b2ab',
};

/** Categorical palette (YNAB's report colors). */
export const seriesPalette = [
  '#545bfe',
  '#f5c518',
  '#8bd448',
  '#f76b15',
  '#3e9bfd',
  '#d6409f',
  '#46a758',
  '#8e4ec6',
  '#e5484d',
  '#12a594',
  '#ffb224',
  '#8d8d86',
];

/**
 * Axis tick label for an amount in cents: the budget's currency and number
 * format without decimals, like desktop-client's 'financial-no-decimals'.
 */
export function tickMoney(value: number) {
  return formatMoney(value, { decimals: 0 });
}
