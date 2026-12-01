import { createFileRoute } from '@tanstack/react-router';

import { CalendarReport } from '#features/reports/pages/CalendarReport';

export const Route = createFileRoute('/_app/reports/calendar')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function CalendarReportRoute() {
    const { widget } = Route.useSearch();
    return <CalendarReport key={widget} widgetId={widget} />;
  },
});
