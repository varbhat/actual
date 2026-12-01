import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CalendarWidget } from '@actual-app/core/types/models';

import { FilterBar } from '#components/filters/FilterBar';
import { cn } from '#components/ui/cn';
import { Sheet } from '#features/mobile/Sheet';
import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { DayTransactions } from '#features/reports/DayTransactions';
import { monthsIn } from '#features/reports/range';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { useDailyTotals, useRange } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import { MonthCalendar } from '#features/reports/widgets/MonthCalendar';
import { useFormatDate } from '#lib/useFormatDate';
import { useIsNarrow } from '#lib/useIsNarrow';

type Meta = NonNullable<CalendarWidget['meta']>;

export function CalendarReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
  });
  const { data: earliest = '' } = useEarliestMonth();
  const range = useRange(meta.timeFrame, 1);
  const { data: totals } = useDailyTotals(range, meta);
  const [day, setDay] = useState<string | null>(null);
  const isNarrow = useIsNarrow();
  const months = range ? monthsIn(range) : [];
  return (
    <ReportShell
      title={meta.name || t('Calendar')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <RangePicker
            value={meta.timeFrame}
            range={range}
            earliest={earliest}
            onChange={timeFrame => update({ timeFrame })}
          />
          <FilterBar
            conditions={meta.conditions ?? []}
            conditionsOp={meta.conditionsOp ?? 'and'}
            onChange={(conditions, conditionsOp) =>
              update({ conditions, conditionsOp })
            }
          />
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div
          className={cn(
            'grid content-start gap-4',
            months.length > 1 && 'md:grid-cols-2',
          )}
        >
          {months.map(m => (
            <Card key={m}>
              <MonthCalendar
                month={m}
                totals={totals}
                selected={day}
                onSelect={setDay}
              />
            </Card>
          ))}
        </div>
        {isNarrow ? (
          <Sheet
            opened={!!day}
            onClose={() => setDay(null)}
            title={day ? formatDate(day) : ''}
          >
            <div className="px-3 pb-3">
              {day && <DayTransactions day={day} />}
            </div>
          </Sheet>
        ) : (
          <Card className="h-fit lg:sticky lg:top-4">
            <h2 className="mb-2 font-bold">
              {day ? formatDate(day) : t('Select a day')}
            </h2>
            {day && <DayTransactions day={day} />}
          </Card>
        )}
      </div>
    </ReportShell>
  );
}
