import type { DashboardPageEntity } from '@actual-app/core/types/models';
import { createFileRoute, redirect } from '@tanstack/react-router';

import { send } from '#lib/backend';

export const Route = createFileRoute('/_app/reports/')({
  beforeLoad: async () => {
    const pages = (await send('dashboard-get-pages')) as DashboardPageEntity[];
    const first = [...pages].sort((a, b) => a.sort_order - b.sort_order)[0];
    const dashboardId =
      first?.id ??
      ((await send('dashboard-create', { name: 'Main' })) as string);
    throw redirect({
      to: '/reports/$dashboardId',
      params: { dashboardId },
      replace: true,
    });
  },
});
