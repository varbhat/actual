import { createFileRoute } from '@tanstack/react-router';

import { CashFlowReport } from '#features/reports/pages/CashFlowReport';

export const Route = createFileRoute('/_app/reports/cash-flow')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function CashFlowReportRoute() {
    const { widget } = Route.useSearch();
    return <CashFlowReport key={widget} widgetId={widget} />;
  },
});
