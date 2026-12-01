// `theme_*` variables for colour formulas. Actual exposes its theme tokens by
// name (e.g. theme_numberPositive); web-next maps the commonly used ones onto
// its own tokens so existing colour formulas keep working.
const MAP: Record<string, string> = {
  pageText: '--color-ink',
  pageTextLight: '--color-ink-muted',
  pageTextSubdued: '--color-ink-faint',
  tableText: '--color-ink',
  numberPositive: '--color-success',
  numberNegative: '--color-danger',
  numberNeutral: '--color-ink-muted',
  budgetNumberPositive: '--color-success',
  budgetNumberNegative: '--color-danger',
  budgetNumberZero: '--color-ink-faint',
  toBudgetPositive: '--color-success',
  toBudgetNegative: '--color-danger',
  toBudgetZero: '--color-ink-muted',
  errorText: '--color-danger',
  warningText: '--color-progress-underfunded',
  noticeText: '--color-success',
  reportsGreen: '--color-success',
  reportsRed: '--color-danger',
  reportsBlue: '--color-primary',
  reportsGray: '--color-ink-faint',
  accent: '--color-primary',
  buttonPrimaryBackground: '--color-primary',
  templateNumberFunded: '--color-progress-funded',
  templateNumberUnderFunded: '--color-progress-underfunded',
};

export function formulaThemeColors(): Record<string, string> {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Object.entries(MAP)
      .map(
        ([name, cssVar]) =>
          [`theme_${name}`, style.getPropertyValue(cssVar).trim()] as const,
      )
      .filter(([, v]) => v),
  );
}
