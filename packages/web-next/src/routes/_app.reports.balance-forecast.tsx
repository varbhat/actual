import { createFileRoute } from '@tanstack/react-router';

import { BalanceForecastReport } from '#features/reports/pages/BalanceForecastReport';

export const Route = createFileRoute('/_app/reports/balance-forecast')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function BalanceForecastReportRoute() {
    const { widget } = Route.useSearch();
    return <BalanceForecastReport key={widget} widgetId={widget} />;
  },
});
