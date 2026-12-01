import { createFileRoute } from '@tanstack/react-router';

import { ReportsDashboard } from '#features/reports/ReportsDashboard';

export const Route = createFileRoute('/_app/reports/$dashboardId')({
  component: function DashboardRoute() {
    const { dashboardId } = Route.useParams();
    return <ReportsDashboard dashboardId={dashboardId} />;
  },
});
