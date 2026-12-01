import { FormulaResult } from '#features/formula/FormulaResult';
import { useFormulaWidget } from '#features/formula/useFormulaWidget';
import type { FormulaMeta } from '#features/formula/useFormulaWidget';

export function FormulaCard({
  meta,
}: {
  meta: FormulaMeta | null | undefined;
}) {
  const { result, isLoading, error, customColor } = useFormulaWidget(meta);
  return (
    <div className="flex h-full flex-col">
      <FormulaResult
        value={result}
        // Only show the skeleton before the first value; a refresh keeps the
        // previous value in place (as desktop does).
        loading={isLoading && result === null && !error}
        error={error}
        fontSizeMode={meta?.fontSizeMode}
        staticFontSize={meta?.staticFontSize}
        customColor={customColor}
      />
    </div>
  );
}
