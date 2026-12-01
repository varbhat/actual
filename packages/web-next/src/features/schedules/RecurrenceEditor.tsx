import { Trans, useTranslation } from 'react-i18next';

// Recurrence settings (Actual's RecurConfig): frequency, interval, start,
// end, weekend handling.
import type { RecurConfig } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { inputClass } from '#components/ui/inputClass';

import { MonthlyPatterns } from './MonthlyPatterns';
import { addPattern, setFrequency } from './recurrence';

export function RecurrenceEditor({
  value,
  onChange,
}: {
  value: RecurConfig;
  onChange: (v: RecurConfig) => void;
}) {
  const { t } = useTranslation();
  const cls = cn(inputClass, 'h-8 px-2 text-[13px]');
  return (
    <div className="space-y-3 rounded-xl bg-surface p-3 text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <Trans>Every</Trans>
        <input
          type="number"
          min={1}
          className={cn(cls, 'w-16')}
          value={value.interval ?? 1}
          onChange={e =>
            onChange({
              ...value,
              interval: Math.max(1, Number(e.target.value)),
            })
          }
        />
        <select
          className={cn(cls, 'w-32')}
          value={value.frequency}
          onChange={e =>
            onChange(
              setFrequency(value, e.target.value as RecurConfig['frequency']),
            )
          }
        >
          <option value="daily">{t('days')}</option>
          <option value="weekly">{t('weeks')}</option>
          <option value="monthly">{t('months')}</option>
          <option value="yearly">{t('years')}</option>
        </select>
        {t('starting')}
        <DateInput
          className={cn(cls, 'w-40')}
          value={value.start}
          onChange={v => onChange({ ...value, start: v })}
        />
        {value.frequency === 'monthly' && !value.patterns?.length && (
          <button
            type="button"
            className="h-8 rounded-lg px-2 font-semibold text-primary hover:bg-primary-soft"
            onClick={() => onChange(addPattern(value))}
          >
            <Trans>Add specific days</Trans>
          </button>
        )}
      </div>
      {value.frequency === 'monthly' && !!value.patterns?.length && (
        <MonthlyPatterns value={value} onChange={onChange} />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Trans>Ends</Trans>
        <select
          className={cn(cls, 'w-44')}
          value={value.endMode ?? 'never'}
          onChange={e =>
            onChange({
              ...value,
              endMode: e.target.value as RecurConfig['endMode'],
            })
          }
        >
          <option value="never">{t('never')}</option>
          <option value="after_n_occurrences">
            {t('after a number of times')}
          </option>
          <option value="on_date">{t('on a date')}</option>
        </select>
        {value.endMode === 'after_n_occurrences' && (
          <input
            type="number"
            min={1}
            className={cn(cls, 'w-20')}
            value={value.endOccurrences ?? 1}
            onChange={e =>
              onChange({
                ...value,
                endOccurrences: Math.max(1, Number(e.target.value)),
              })
            }
          />
        )}
        {value.endMode === 'on_date' && (
          <DateInput
            className={cn(cls, 'w-40')}
            value={value.endDate ?? ''}
            onChange={v => onChange({ ...value, endDate: v })}
          />
        )}
      </div>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={!!value.skipWeekend}
          onChange={e => onChange({ ...value, skipWeekend: e.target.checked })}
          className="size-4 accent-[var(--color-primary)]"
        />
        <Trans>Move schedule</Trans>
        <select
          disabled={!value.skipWeekend}
          className={cn(cls, 'w-28')}
          value={value.weekendSolveMode ?? 'after'}
          onChange={e =>
            onChange({
              ...value,
              weekendSolveMode: e.target.value as 'before' | 'after',
            })
          }
        >
          <option value="before">{t('before')}</option>
          <option value="after">{t('after')}</option>
        </select>
        {t('weekend')}
      </label>
    </div>
  );
}
