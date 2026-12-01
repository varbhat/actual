import { createFileRoute } from '@tanstack/react-router';

import { SpendingReport } from '#features/reports/pages/SpendingReport';

export const Route = createFileRoute('/_app/reports/spending')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function SpendingReportRoute() {
    const { widget } = Route.useSearch();
    return <SpendingReport key={widget} widgetId={widget} />;
  },
});
