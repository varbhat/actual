import { createFileRoute } from '@tanstack/react-router';

import { AgeOfMoneyReport } from '#features/reports/pages/AgeOfMoneyReport';

export const Route = createFileRoute('/_app/reports/age-of-money')({
  validateSearch: (s: Record<string, unknown>): { widget?: string } => ({
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function AgeOfMoneyReportRoute() {
    const { widget } = Route.useSearch();
    return <AgeOfMoneyReport key={widget} widgetId={widget} />;
  },
});
