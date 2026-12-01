import { createFileRoute, redirect } from '@tanstack/react-router';

import { send } from '#lib/backend';
import { ensureBudgetOpen } from '#lib/budget-file';
import { SIDEBAR_PATHS } from '#lib/sidebarMenu';
import type { SidebarItemId } from '#lib/sidebarMenu';

export const Route = createFileRoute('/')({
  beforeLoad: async ({ context }) => {
    const open = await ensureBudgetOpen(context.queryClient);
    if (!open) throw redirect({ to: '/budgets' });
    // Actual's "Start page" setting.
    const prefs = await send('preferences/get');
    const start = (prefs['sidebar-start-page'] ?? 'budget') as SidebarItemId;
    throw redirect({ to: SIDEBAR_PATHS[start] ?? '/budget' });
  },
});
