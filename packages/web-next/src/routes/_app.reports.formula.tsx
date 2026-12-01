import { createFileRoute } from '@tanstack/react-router';

import { FormulaReport } from '#features/formula/FormulaReport';

export const Route = createFileRoute('/_app/reports/formula')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function FormulaReportRoute() {
    const { widget } = Route.useSearch();
    return <FormulaReport key={widget} widgetId={widget} />;
  },
});
