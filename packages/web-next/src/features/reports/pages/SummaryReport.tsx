import { Trans, useTranslation } from 'react-i18next';

import type {
  RuleConditionEntity,
  SummaryContent,
  SummaryWidget,
} from '@actual-app/core/types/models';

import { Card } from '#features/reports/Card';
import { useEarliestMonth } from '#features/reports/dashboard';
import { LiveToggle } from '#features/reports/LiveToggle';
import { RangePicker } from '#features/reports/RangePicker';
import { ReportShell } from '#features/reports/ReportShell';
import { SummaryFormula } from '#features/reports/summary/SummaryFormula';
import { useRange, useSummary } from '#features/reports/useReportData';
import { useWidgetState } from '#features/reports/useWidgetState';
import {
  isSummaryType,
  parseSummaryContent,
} from '#features/reports/widgets/summaryFormat';

type Meta = NonNullable<SummaryWidget['meta']>;

/** What desktop writes to `meta.content`, whatever the type. */
type StoredSummaryContent = {
  type: SummaryContent['type'];
  divisorConditions?: RuleConditionEntity[];
  divisorConditionsOp?: 'and' | 'or';
  divisorAllTimeDateRange?: boolean;
  fontSize?: number;
};

export function SummaryReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {
    conditions: [],
    conditionsOp: 'and',
  });
  const { data: earliest = '' } = useEarliestMonth();
  // Desktop defaults a summary without a time frame to the current month.
  const range = useRange(meta.timeFrame, 1);
  const content = parseSummaryContent(meta.content);
  const setContent = (c: SummaryContent) =>
    update({ content: JSON.stringify(c) });
  // Desktop keeps the divisor fields on every type, so switching back to
  // percentage restores them.
  const stored = content as StoredSummaryContent;
  const divisorConditions = stored.divisorConditions ?? [];
  const divisorConditionsOp = stored.divisorConditionsOp ?? 'and';
  const divisorAllTimeDateRange = stored.divisorAllTimeDateRange ?? false;
  const { data } = useSummary(
    range,
    meta,
    content.type,
    content.type === 'percentage'
      ? {
          conditions: content.divisorConditions,
          conditionsOp: content.divisorConditionsOp,
        }
      : undefined,
    content.type === 'percentage' && divisorAllTimeDateRange,
  );
  const withDivisor = (patch: Partial<StoredSummaryContent>) =>
    setContent({
      ...content,
      divisorConditions,
      divisorConditionsOp,
      divisorAllTimeDateRange,
      ...patch,
    } as SummaryContent);
  return (
    <ReportShell
      title={meta.name || t('Summary')}
      onSaveWidget={save}
      dirty={dirty}
      filters={
        <>
          <LiveToggle
            value={meta.timeFrame}
            range={range}
            onChange={timeFrame => update({ timeFrame })}
          />
          <RangePicker
            value={meta.timeFrame}
            range={range}
            earliest={earliest}
            onChange={timeFrame => update({ timeFrame })}
          />
        </>
      }
    >
      <Card className="space-y-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
          <label className="flex items-center gap-2">
            <span className="font-semibold">
              <Trans>Show as</Trans>
            </span>
            <select
              aria-label={t('Show as')}
              className="h-8 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]"
              value={content.type}
              onChange={e =>
                isSummaryType(e.target.value) &&
                withDivisor({ type: e.target.value })
              }
            >
              <option value="sum">
                <Trans>Sum</Trans>
              </option>
              <option value="avgPerMonth">
                <Trans>Average per month</Trans>
              </option>
              <option value="avgPerYear">
                <Trans>Average per year</Trans>
              </option>
              <option value="avgPerTransact">
                <Trans>Average per transaction</Trans>
              </option>
              <option value="percentage">
                <Trans>Percentage</Trans>
              </option>
            </select>
          </label>
          {content.type === 'percentage' && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={divisorAllTimeDateRange}
                onChange={e =>
                  withDivisor({ divisorAllTimeDateRange: e.target.checked })
                }
                className="size-4 accent-[var(--color-primary)]"
              />
              <Trans>All time divisor</Trans>
            </label>
          )}
        </div>
        <div className="py-4 md:py-8">
          <SummaryFormula
            content={content}
            data={data}
            dividend={{
              conditions: meta.conditions ?? [],
              conditionsOp: meta.conditionsOp ?? 'and',
              onChange: (conditions, conditionsOp) =>
                update({ conditions, conditionsOp }),
            }}
            divisor={{
              conditions: divisorConditions,
              conditionsOp: divisorConditionsOp,
              onChange: (c, op) =>
                withDivisor({ divisorConditions: c, divisorConditionsOp: op }),
            }}
          />
        </div>
      </Card>
    </ReportShell>
  );
}
