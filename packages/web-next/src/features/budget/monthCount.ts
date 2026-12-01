// How many budget months fit side by side (desktop DynamicBudgetTable rules).

export const MAX_BUDGET_MONTHS = 6;

/** Months that fit in `width` px after the category column. */
export function numPossibleMonths(width: number, categoryWidth: number) {
  const tableWidth = width - categoryWidth;
  if (tableWidth < 500) return 1;
  if (tableWidth < 750) return 2;
  if (tableWidth < 1000) return 3;
  if (tableWidth < 1250) return 4;
  if (tableWidth < 1500) return 5;
  return MAX_BUDGET_MONTHS;
}

/** Months actually shown: the user's choice, capped by what fits. */
export function monthsShown(maxMonths: number | undefined, possible: number) {
  return Math.max(1, Math.min(maxMonths ?? 1, possible, MAX_BUDGET_MONTHS));
}
