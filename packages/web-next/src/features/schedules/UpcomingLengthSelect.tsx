import { Trans, useTranslation } from 'react-i18next';

// Upcoming window for schedules: presets or a custom "N-unit" value
// (loot-core shared/schedules.ts format).
import { UPCOMING_LENGTH_PRESET_VALUES } from '@actual-app/core/shared/schedules';

import { cn } from '#components/ui/cn';

export function UpcomingLengthSelect({
  value,
  onChange,
  allowDefault = false,
  className,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
  allowDefault?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const labels: Record<string, string> = {
    '1': t('1 day'),
    '7': t('1 week'),
    '14': t('2 weeks'),
    oneMonth: t('1 month'),
    currentMonth: t('End of the current month'),
    custom: t('Custom length'),
  };
  const isCustom =
    !!value &&
    !(UPCOMING_LENGTH_PRESET_VALUES as readonly string[]).includes(value);
  const [num, unit] = isCustom ? value.split('-') : ['1', 'week'];
  const field =
    'h-8 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]';
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-2', className)}>
      <select
        aria-label={t('Upcoming length')}
        className={field}
        value={value == null ? 'default' : isCustom ? 'custom' : value}
        onChange={e =>
          onChange(
            e.target.value === 'default'
              ? null
              : e.target.value === 'custom'
                ? '2-week'
                : e.target.value,
          )
        }
      >
        {allowDefault && (
          <option value="default">
            <Trans>Use global default</Trans>
          </option>
        )}
        {UPCOMING_LENGTH_PRESET_VALUES.map(v => (
          <option key={v} value={v}>
            {labels[v]}
          </option>
        ))}
        <option value="custom">{labels.custom}</option>
      </select>
      {isCustom && (
        <>
          <input
            type="number"
            min={1}
            aria-label={t('Number')}
            className={cn(field, 'w-16')}
            value={num}
            onChange={e =>
              onChange(`${Math.max(1, Number(e.target.value) || 1)}-${unit}`)
            }
          />
          <select
            aria-label={t('Unit')}
            className={field}
            value={unit}
            onChange={e => onChange(`${num}-${e.target.value}`)}
          >
            <option value="day">{t('days')}</option>
            <option value="week">{t('weeks')}</option>
            <option value="month">{t('months')}</option>
            <option value="year">{t('years')}</option>
          </select>
        </>
      )}
    </span>
  );
}
