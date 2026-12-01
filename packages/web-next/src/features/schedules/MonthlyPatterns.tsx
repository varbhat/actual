import { Trans, useTranslation } from 'react-i18next';

import type { RecurConfig, RecurPattern } from '@actual-app/core/types/models';
import { Minus, Plus } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import {
  addPattern,
  DAY_OF_MONTH_OPTIONS,
  removePattern,
  updatePattern,
  WEEKDAY_TYPES,
} from './recurrence';

/** Monthly "specific days" rows: [Last|1…31] [Day|Sunday…Saturday]. */
export function MonthlyPatterns({
  value,
  onChange,
}: {
  value: RecurConfig;
  onChange: (v: RecurConfig) => void;
}) {
  const { t } = useTranslation();
  const cls = cn(inputClass, 'h-8 min-w-0 flex-1 px-2 text-[13px]');
  const weekdayNames: Record<(typeof WEEKDAY_TYPES)[number], string> = {
    SU: t('Sunday'),
    MO: t('Monday'),
    TU: t('Tuesday'),
    WE: t('Wednesday'),
    TH: t('Thursday'),
    FR: t('Friday'),
    SA: t('Saturday'),
  };
  const patterns = value.patterns ?? [];
  const setAt = (index: number, change: Partial<RecurPattern>) =>
    onChange({
      ...value,
      patterns: patterns.map((p, i) =>
        i === index ? updatePattern(p, change) : p,
      ),
    });
  const iconBtn =
    'flex size-8 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2';
  return (
    <div className="space-y-2">
      {patterns.map((pattern, index) => (
        // Patterns have no identity of their own; position is the key.
        // oxlint-disable-next-line react/no-array-index-key
        <div key={index} className="flex items-center gap-2">
          <select
            aria-label={t('Day of month')}
            className={cls}
            value={pattern.value}
            onChange={e => setAt(index, { value: Number(e.target.value) })}
          >
            <option value={-1}>
              <Trans>Last</Trans>
            </option>
            {DAY_OF_MONTH_OPTIONS.map(day => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
          <select
            aria-label={t('Day type')}
            className={cls}
            value={pattern.type}
            onChange={e =>
              setAt(index, { type: e.target.value as RecurPattern['type'] })
            }
          >
            <option value="day">
              <Trans>Day</Trans>
            </option>
            {WEEKDAY_TYPES.map(type => (
              <option key={type} value={type}>
                {weekdayNames[type]}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label={t('Remove recurrence')}
            className={iconBtn}
            onClick={() => onChange(removePattern(value, index))}
          >
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('Add recurrence')}
            className={iconBtn}
            onClick={() => onChange(addPattern(value))}
          >
            <Plus className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
