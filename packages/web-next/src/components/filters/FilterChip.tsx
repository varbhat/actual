import { useTranslation } from 'react-i18next';

import { titleFirst } from '@actual-app/core/shared/util';
import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { X } from 'lucide-react';

import { isValuelessOp, valueText } from '#features/rules/ruleText';
import { useNameLookups } from '#features/rules/useNameLookups';
import { friendlyOp, mapField } from '#lib/rule-names';

export function FilterChip({
  condition,
  onClick,
  onRemove,
}: {
  condition: RuleConditionEntity;
  onClick: () => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const names = useNameLookups();
  return (
    <span className="inline-flex min-h-7 max-w-full items-stretch overflow-hidden rounded-lg bg-primary-soft text-[12px] text-primary">
      <button
        type="button"
        onClick={onClick}
        className="min-w-0 px-2.5 py-1 text-left leading-tight hover:bg-primary-soft-hover"
      >
        <span className="font-semibold">
          {titleFirst(mapField(condition.field, condition.options))}
          {condition.options?.month
            ? ` (${t('month')})`
            : condition.options?.year
              ? ` (${t('year')})`
              : ''}
        </span>{' '}
        {friendlyOp(condition.op, condition.type)}
        {!isValuelessOp(condition.op) && (
          <>
            {' '}
            <span className="font-semibold">
              {valueText(condition.field, condition.value, names)}
            </span>
          </>
        )}
      </button>
      <button
        type="button"
        aria-label={t('Remove filter')}
        onClick={onRemove}
        className="shrink-0 px-1.5 hover:bg-primary-soft-hover"
      >
        <X className="size-3.5" />
      </button>
    </span>
  );
}
