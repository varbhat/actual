import { createFileRoute } from '@tanstack/react-router';

import { SankeyReport } from '#features/reports/pages/SankeyReport';

export const Route = createFileRoute('/_app/reports/sankey')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function SankeyReportRoute() {
    const { widget } = Route.useSearch();
    return <SankeyReport key={widget} widgetId={widget} />;
  },
});
