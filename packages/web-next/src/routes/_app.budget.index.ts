import * as monthUtils from '@actual-app/core/shared/months';
import { createFileRoute, redirect } from '@tanstack/react-router';

import { readLocal } from '#lib/ui-state';

function startMonth() {
  const saved = readLocal<string | null>('budget.startMonth', null);
  return saved && /^\d{4}-\d{2}$/.test(saved)
    ? saved
    : monthUtils.currentMonth();
}

export const Route = createFileRoute('/_app/budget/')({
  beforeLoad: () => {
    throw redirect({
      to: '/budget/$month',
      // Reopen the month last viewed, like desktop's `budget.startMonth` local pref.
      params: { month: startMonth() },
    });
  },
});
