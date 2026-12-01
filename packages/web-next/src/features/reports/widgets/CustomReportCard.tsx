import { Trans } from 'react-i18next';

import type { CustomReportEntity } from '@actual-app/core/types/models';

import { DEFAULT_REPORT, reportRange } from '#features/reports/customReport';
import { CustomReportChart } from '#features/reports/CustomReportChart';
import { useEarliestMonth } from '#features/reports/dashboard';
import { useCustomReportRows } from '#features/reports/useCustomReportRows';
import { useSyncedPref } from '#lib/prefs';

/** A saved custom report on the dashboard, drawn with its own graph type and live range. */
export function CustomReportCard({
  report,
  height,
}: {
  report: CustomReportEntity | undefined;
  height: number;
}) {
  const { data: earliest } = useEarliestMonth();
  const r = report ?? DEFAULT_REPORT;
  const [firstDay] = useSyncedPref('firstDayOfWeekIdx');
  const range = earliest ? reportRange(r, earliest, firstDay) : null;
  const { rows, periods } = useCustomReportRows(r, range);
  if (!report) {
    return (
      <p className="py-6 text-center text-[13px] text-ink-muted">
        <Trans>This report no longer exists.</Trans>
      </p>
    );
  }
  return range ? (
    <div className="h-full overflow-hidden">
      <CustomReportChart
        report={report}
        rows={rows}
        periods={periods}
        height={Math.max(120, height - 20)}
        compact
      />
    </div>
  ) : null;
}
