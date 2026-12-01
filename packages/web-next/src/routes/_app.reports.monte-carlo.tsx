import { createFileRoute } from '@tanstack/react-router';

import { MonteCarloReport } from '#features/montecarlo/MonteCarloReport';

export const Route = createFileRoute('/_app/reports/monte-carlo')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function MonteCarloReportRoute() {
    const { widget } = Route.useSearch();
    return <MonteCarloReport key={widget} widgetId={widget} />;
  },
});
