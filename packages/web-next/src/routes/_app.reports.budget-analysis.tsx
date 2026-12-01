import { createFileRoute } from '@tanstack/react-router';

import { BudgetAnalysisReport } from '#features/reports/pages/BudgetAnalysisReport';

export const Route = createFileRoute('/_app/reports/budget-analysis')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function BudgetAnalysisReportRoute() {
    const { widget } = Route.useSearch();
    return <BudgetAnalysisReport key={widget} widgetId={widget} />;
  },
});
