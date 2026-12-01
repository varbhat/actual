import { Trans } from 'react-i18next';

import type {
  RuleConditionEntity,
  SummaryContent,
} from '@actual-app/core/types/models';
import { Equal } from 'lucide-react';

import { cn } from '#components/ui/cn';
import type { SummaryResult } from '#features/reports/summaryMath';
import {
  formatSummaryNumber,
  summaryDisplay,
  summaryTone,
} from '#features/reports/widgets/summaryFormat';
import { formatMoney, monthLabel } from '#lib/format';

import { SumWithRange } from './SumWithRange';

type Filters = {
  conditions: RuleConditionEntity[];
  conditionsOp: 'and' | 'or';
  onChange: (conditions: RuleConditionEntity[], op: 'and' | 'or') => void;
};

const rule = 'my-3 w-full border-y-2 border-current md:my-8';

/**
 * Desktop's summary formula: Σ(filters) [÷ divisor] = result, in a row on
 * wide screens and stacked on phones.
 */
export function SummaryFormula({
  content,
  data,
  dividend,
  divisor,
}: {
  content: SummaryContent;
  data: SummaryResult | undefined;
  dividend: Filters;
  divisor: Filters;
}) {
  const type = content.type;
  const from = data ? monthLabel(data.start.slice(0, 7), 'MMM yy') : '';
  const to = data ? monthLabel(data.end.slice(0, 7), 'MMM yy') : '';
  const showDivisorRange =
    type === 'percentage' && !content.divisorAllTimeDateRange;
  const total = data?.total ?? 0;
  const divisorText =
    type === 'percentage'
      ? formatMoney(Math.round(data?.divisor ?? 0))
      : formatSummaryNumber(data?.divisor ?? 0);
  return (
    <div className="flex w-full flex-col items-center justify-center gap-6 md:flex-row md:gap-0">
      <div className="flex flex-col items-stretch">
        <SumWithRange from={from} to={to} {...dividend} />
        {type === 'percentage' && (
          <>
            <div className={rule} />
            <SumWithRange
              from={showDivisorRange ? from : ''}
              to={showDivisorRange ? to : ''}
              {...divisor}
            />
          </>
        )}
        {type !== 'percentage' && type !== 'sum' && (
          <>
            <div className={rule} />
            <div className="text-center text-2xl md:text-[32px]">
              {type === 'avgPerMonth' ? (
                <Trans>number of months</Trans>
              ) : type === 'avgPerYear' ? (
                <Trans>number of years</Trans>
              ) : (
                <Trans>number of transactions</Trans>
              )}
            </div>
          </>
        )}
      </div>
      {type !== 'sum' && (
        <>
          <Equal
            aria-hidden
            className="ml-14 hidden size-[50px] shrink-0 md:block"
          />
          <div className="p-4 text-center text-[32px] tabular-nums md:text-[50px]">
            <div className="privacy-blur">
              {formatMoney(data?.dividend ?? 0)}
            </div>
            <div className={rule} />
            <div className="privacy-blur">{divisorText}</div>
          </div>
        </>
      )}
      <Equal
        aria-hidden
        className="ml-4 hidden size-[50px] shrink-0 md:block"
      />
      <div
        className={cn(
          'w-full text-center text-[40px] leading-tight tabular-nums md:ml-4 md:w-[250px] md:max-w-[250px] md:grow md:text-[50px]',
          summaryTone(total),
        )}
      >
        <span className="privacy-blur">{summaryDisplay(total, type)}</span>
      </div>
    </div>
  );
}
