import { createFileRoute } from '@tanstack/react-router';

import { CustomReportPage } from '#features/reports/pages/CustomReportPage';

export const Route = createFileRoute('/_app/reports/custom')({
  validateSearch: (
    s: Record<string, unknown>,
  ): { id?: string; widget?: string } => ({
    id: typeof s.id === 'string' ? s.id : undefined,
    widget: typeof s.widget === 'string' ? s.widget : undefined,
  }),
  component: function CustomReportRoute() {
    const { id } = Route.useSearch();
    return <CustomReportPage key={id ?? 'new'} reportId={id} />;
  },
});
