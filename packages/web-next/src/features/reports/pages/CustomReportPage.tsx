import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CustomReportEntity } from '@actual-app/core/types/models';
import { useNavigate } from '@tanstack/react-router';
import { Calendar } from 'lucide-react';

import { FilterBar } from '#components/filters/FilterBar';
import { Card } from '#features/reports/Card';
import {
  DEFAULT_REPORT,
  normalizeReport,
  reportRange,
} from '#features/reports/customReport';
import { CustomReportChart } from '#features/reports/CustomReportChart';
import { CustomReportSaveMenu } from '#features/reports/CustomReportSaveMenu';
import { CustomReportSidebar } from '#features/reports/CustomReportSidebar';
import {
  useCustomReports,
  useEarliestMonth,
} from '#features/reports/dashboard';
import { ReportShell } from '#features/reports/ReportShell';
import { useCustomReportRows } from '#features/reports/useCustomReportRows';
import { useDrilldown } from '#features/reports/useDrilldown';
import { monthLabel, monthUtils } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';
import { useLocalState } from '#lib/ui-state';
import { useFormatDate } from '#lib/useFormatDate';

export function CustomReportPage({ reportId }: { reportId?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: reports } = useCustomReports();
  const { data: earliest } = useEarliestMonth();
  const saved = reports?.find(r => r.id === reportId);
  const [report, setReport] = useState<CustomReportEntity>(DEFAULT_REPORT);
  useEffect(() => {
    setReport(saved ?? DEFAULT_REPORT);
  }, [saved]);
  const formatDate = useFormatDate();
  const [firstDay] = useSyncedPref('firstDayOfWeekIdx');
  const range = earliest ? reportRange(report, earliest, firstDay) : null;
  const { rows, periods } = useCustomReportRows(report, range);
  const drill = useDrilldown(report, range ?? { start: '', end: '' });
  const [legend, setLegend] = useLocalState('reportsViewLegend', true);
  const [summary, setSummary] = useLocalState('reportsViewSummary', false);
  const [labels, setLabels] = useLocalState('reportsViewLabel', false);
  const display = { legend, summary, labels };
  const setDisplay = (d: typeof display) => {
    setLegend(d.legend);
    setSummary(d.summary);
    setLabels(d.labels);
  };
  const patch = (p: Partial<CustomReportEntity>) =>
    setReport(r => normalizeReport({ ...r, ...p }));
  const choose = (id: string | null) =>
    void navigate({ to: '/reports/custom', search: id ? { id } : {} });
  return (
    <ReportShell
      title={saved?.name || t('Custom report')}
      actions={
        <CustomReportSaveMenu
          report={report}
          saved={saved}
          onSaved={r => (r.id !== reportId ? choose(r.id) : setReport(r))}
          onChoose={choose}
          onRevert={() => saved && setReport(saved)}
        />
      }
      filters={
        <>
          {range && (
            // Same chip as the other reports' RangePicker; the range itself
            // is edited in the sidebar ("Date range").
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 text-[13px] font-semibold text-primary">
              <Calendar className="size-4" />
              {wholeMonths(range)
                ? range.start.slice(0, 7) === range.end.slice(0, 7)
                  ? monthLabel(range.start.slice(0, 7))
                  : `${monthLabel(range.start.slice(0, 7))} – ${monthLabel(range.end.slice(0, 7))}`
                : `${formatDate(range.start)} – ${formatDate(range.end)}`}
            </span>
          )}
          <FilterBar
            conditions={report.conditions ?? []}
            conditionsOp={report.conditionsOp}
            onChange={(conditions, conditionsOp) =>
              patch({ conditions, conditionsOp })
            }
          />
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <Card className="h-fit">
          <CustomReportSidebar
            report={report}
            range={range}
            onChange={patch}
            display={display}
            onDisplay={setDisplay}
          />
        </Card>
        <Card>
          {range && (
            <CustomReportChart
              report={report}
              rows={rows}
              periods={periods}
              display={display}
              onDrill={drill}
            />
          )}
        </Card>
      </div>
    </ReportShell>
  );
}

/** The range covers whole calendar months (1st → last day). */
function wholeMonths(range: { start: string; end: string }) {
  return (
    range.start.endsWith('-01') &&
    range.end === monthUtils.lastDayOfMonth(range.end.slice(0, 7))
  );
}
