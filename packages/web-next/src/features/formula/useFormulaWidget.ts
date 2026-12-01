import type { FormulaWidget } from '@actual-app/core/types/models';

import { useAccounts } from '#lib/data';

import { formulaThemeColors } from './themeColors';
import { useFormulaExecution } from './useFormulaExecution';

export type FormulaMeta = NonNullable<FormulaWidget['meta']>;
export const DEFAULT_FORMULA = '=SUM(1, 2, 3)';

/** Evaluates a formula widget's main formula and (optional) colour formula. */
export function useFormulaWidget(meta: FormulaMeta | null | undefined) {
  const { data: accounts } = useAccounts();
  const simpleAccounts = (accounts ?? [])
    .filter(a => !a.tombstone)
    .map(a => ({ id: a.id, name: a.name }));
  const queries = meta?.queries ?? {};
  const main = useFormulaExecution(
    meta?.formula || DEFAULT_FORMULA,
    queries,
    meta?.queriesVersion,
    undefined,
    simpleAccounts,
  );
  const colorFormula = meta?.colorFormula || '';
  const color = useFormulaExecution(
    colorFormula,
    queries,
    meta?.queriesVersion,
    {
      RESULT:
        typeof main.result === 'number' || typeof main.result === 'string'
          ? main.result
          : 0,
      ...formulaThemeColors(),
    },
    simpleAccounts,
  );
  return {
    ...main,
    customColor:
      colorFormula && !color.error && color.result
        ? String(color.result)
        : null,
  };
}
