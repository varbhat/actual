import { Trans } from 'react-i18next';

import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { Sigma } from 'lucide-react';

import { FilterBar } from '#components/filters/FilterBar';

/**
 * Desktop's SumWithRange: a Σ with the range's last month above and first
 * month below, then the filters it sums over in parentheses.
 */
export function SumWithRange({
  from,
  to,
  conditions,
  conditionsOp,
  onChange,
}: {
  from: string;
  to: string;
  conditions: RuleConditionEntity[];
  conditionsOp: 'and' | 'or';
  onChange: (conditions: RuleConditionEntity[], op: 'and' | 'or') => void;
}) {
  return (
    <div className="grid grid-cols-[auto_12px_minmax(0,1fr)_12px] items-stretch">
      <div className="relative mr-7 self-center md:mr-12">
        <Sigma className="size-[34px] md:size-[50px]" strokeWidth={2.5} />
        {to && (
          <span className="absolute -top-3.5 -right-7 text-[11px] whitespace-nowrap md:-top-5 md:-right-8 md:text-[13px]">
            {to}
          </span>
        )}
        {from && (
          <span className="absolute -right-7 -bottom-3.5 text-[11px] whitespace-nowrap md:-right-8 md:-bottom-5 md:text-[13px]">
            {from}
          </span>
        )}
      </div>
      <span aria-hidden className="rounded-l-[50%] border-l-2 border-current" />
      <div className="flex max-w-[200px] min-w-[120px] flex-col justify-center gap-1.5 px-2 py-2 md:max-w-[240px] md:px-4">
        {conditions.length === 0 && (
          <span className="text-base font-semibold text-primary md:text-[22px]">
            <Trans>all transactions</Trans>
          </span>
        )}
        <FilterBar
          stacked
          conditions={conditions}
          conditionsOp={conditionsOp}
          onChange={onChange}
        />
      </div>
      <span aria-hidden className="rounded-r-[50%] border-r-2 border-current" />
    </div>
  );
}
