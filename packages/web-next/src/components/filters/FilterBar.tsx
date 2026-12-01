import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Actual's transaction filters (conditions + all/any), as YNAB-style pills.
import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { ListFilter } from 'lucide-react';

import { Popover } from '#components/ui/Popover';

import { ConditionEditor } from './ConditionEditor';
import { FilterChip } from './FilterChip';

export function FilterBar({
  conditions,
  conditionsOp,
  onChange,
  stacked = false,
}: {
  conditions: RuleConditionEntity[];
  conditionsOp: 'and' | 'or';
  onChange: (conditions: RuleConditionEntity[], op: 'and' | 'or') => void;
  /** One chip per line (the summary report's formula view). */
  stacked?: boolean;
}) {
  const { t } = useTranslation();
  // index being edited; -1 = new filter
  const [editing, setEditing] = useState<number | null>(null);
  const apply = (c: RuleConditionEntity) => {
    const next =
      editing === -1 || editing == null
        ? [...conditions, c]
        : conditions.map((x, i) => (i === editing ? c : x));
    onChange(next, conditionsOp);
    setEditing(null);
  };
  return (
    <div
      className={
        stacked
          ? 'flex flex-col items-start gap-1.5'
          : 'flex flex-wrap items-center gap-1.5'
      }
    >
      {conditions.length > 1 && (
        <select
          aria-label={t('Match')}
          value={conditionsOp}
          onChange={e => onChange(conditions, e.target.value as 'and' | 'or')}
          className="h-7 rounded-lg bg-primary-soft px-2 text-[12px] font-semibold text-primary"
        >
          <option value="and">
            <Trans>All of</Trans>
          </option>
          <option value="or">
            <Trans>Any of</Trans>
          </option>
        </select>
      )}
      {conditions.map((c, i) =>
        editing === i ? (
          <Popover
            key={i}
            opened
            onChange={o => !o && setEditing(null)}
            target={
              <FilterChip
                condition={c}
                onClick={() => setEditing(null)}
                onRemove={() => undefined}
              />
            }
          >
            <ConditionEditor
              initial={c}
              onApply={apply}
              onCancel={() => setEditing(null)}
            />
          </Popover>
        ) : (
          <FilterChip
            key={i}
            condition={c}
            onClick={() => setEditing(i)}
            onRemove={() =>
              onChange(
                conditions.filter((_, j) => j !== i),
                conditionsOp,
              )
            }
          />
        ),
      )}
      <Popover
        opened={editing === -1}
        onChange={o => setEditing(o ? -1 : null)}
        target={
          <button
            type="button"
            data-filter-trigger
            onClick={() => setEditing(editing === -1 ? null : -1)}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 text-[12px] font-semibold text-primary hover:bg-primary-soft-hover"
          >
            <ListFilter className="size-3.5" />
            <Trans>Filter</Trans>
          </button>
        }
      >
        <ConditionEditor onApply={apply} onCancel={() => setEditing(null)} />
      </Popover>
    </div>
  );
}
