import { createFileRoute } from '@tanstack/react-router';

import { NetWorthReport } from '#features/reports/pages/NetWorthReport';

export const Route = createFileRoute('/_app/reports/net-worth')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function NetWorthReportRoute() {
    const { widget } = Route.useSearch();
    return <NetWorthReport key={widget} widgetId={widget} />;
  },
});
