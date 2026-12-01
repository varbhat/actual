import { createFileRoute } from '@tanstack/react-router';

import { SummaryReport } from '#features/reports/pages/SummaryReport';

export const Route = createFileRoute('/_app/reports/summary')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function SummaryReportRoute() {
    const { widget } = Route.useSearch();
    return <SummaryReport key={widget} widgetId={widget} />;
  },
});
