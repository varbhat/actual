import { createFileRoute } from '@tanstack/react-router';

import { CrossoverReport } from '#features/reports/pages/CrossoverReport';

export const Route = createFileRoute('/_app/reports/crossover')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function CrossoverReportRoute() {
    const { widget } = Route.useSearch();
    return <CrossoverReport key={widget} widgetId={widget} />;
  },
});
