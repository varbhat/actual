import { useTranslation } from 'react-i18next';

import type { SummaryWidget } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';
import { useRange, useSummary } from '#features/reports/useReportData';

import {
  parseSummaryContent,
  summaryDisplay,
  summaryTone,
} from './summaryFormat';

// Desktop's SummaryNumber: the value fills the card (container query units).
const FONT_SIZE_SCALE_FACTOR = 1.6;
const CONTAINER_MARGIN = 8;

export function SummaryCard({ meta }: { meta: SummaryWidget['meta'] }) {
  const { t } = useTranslation();
  const content = parseSummaryContent(meta?.content);
  // Desktop defaults a summary without a time frame to the current month.
  const range = useRange(meta?.timeFrame, 1);
  const divisor =
    content.type === 'percentage'
      ? {
          conditions: content.divisorConditions,
          conditionsOp: content.divisorConditionsOp,
        }
      : undefined;
  const { data } = useSummary(
    range,
    meta ?? {},
    content.type,
    divisor,
    content.type === 'percentage' && !!content.divisorAllTimeDateRange,
  );
  if (!data) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-[55%] max-w-40 animate-pulse rounded-md bg-surface-2" />
      </div>
    );
  }
  const total = data.total;
  const text = summaryDisplay(total, content.type);
  const fontSize = `min(${(FONT_SIZE_SCALE_FACTOR * 100) / text.length}cqi, calc(100cqb - ${CONTAINER_MARGIN * 2}px))`;
  return (
    <div
      aria-label={
        total === 0
          ? t('Zero amount')
          : total < 0
            ? t('Negative amount: {{amount}}', { amount: text })
            : t('Positive amount: {{amount}}', { amount: text })
      }
      className={cn(
        'flex h-full min-h-0 w-full items-center justify-center',
        summaryTone(total),
      )}
      style={{ containerType: 'size', margin: `${CONTAINER_MARGIN}px 0` }}
    >
      <span
        aria-hidden
        className="privacy-blur tabular-nums"
        style={{ fontSize, lineHeight: 1 }}
      >
        {text}
      </span>
    </div>
  );
}
