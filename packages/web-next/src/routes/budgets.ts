import { createFileRoute, redirect } from '@tanstack/react-router';

import { BudgetFilesPage } from '#features/manager/BudgetFilesPage';
import { managerGate } from '#lib/server';

export const Route = createFileRoute('/budgets')({
  beforeLoad: async () => {
    const gate = await managerGate();
    if (gate === 'config') throw redirect({ to: '/config-server' });
    if (gate === 'login') throw redirect({ to: '/login' });
    if (gate === 'bootstrap') throw redirect({ to: '/bootstrap' });
  },
  component: BudgetFilesPage,
});
