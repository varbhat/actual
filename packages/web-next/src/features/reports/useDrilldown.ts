import type { CustomReportEntity } from '@actual-app/core/types/models';
import { useNavigate } from '@tanstack/react-router';

import { useAccounts, useCategories } from '#lib/data';

import { reportInterval } from './customReport';
import { drilldownConditions } from './drilldown';
import { periodBounds } from './periods';
import type { MonthRange } from './range';
import type { ReportRow } from './reportRows';

/** Opens the register filtered to a clicked row and/or interval. */
export function useDrilldown(report: CustomReportEntity, range: MonthRange) {
  const navigate = useNavigate();
  const { data: cats } = useCategories();
  const { data: accounts = [] } = useAccounts();
  return (row?: ReportRow, periodKey?: string) => {
    if (report.balanceType === 'Budgeted') {
      void navigate({ to: '/budget' } as never);
      return;
    }
    const interval = reportInterval(report);
    // Range bounds are days for custom reports.
    const { start, end } = periodKey
      ? periodBounds(periodKey, interval, range)
      : range;
    const conditions = drilldownConditions({
      report,
      row,
      start,
      end,
      hiddenCategoryIds: (cats?.list ?? [])
        .filter(c => c.hidden)
        .map(c => c.id),
      offBudgetAccountIds: accounts.filter(a => a.offbudget).map(a => a.id),
    });
    void navigate({ to: '/accounts', search: { conditions } } as never);
  };
}
