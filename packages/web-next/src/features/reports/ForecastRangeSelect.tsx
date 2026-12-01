import { Trans, useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';

import { DateInput } from '#components/ui/DateInput';

import type { ForecastMeta } from './useForecast';

/** Forward-looking forecast ranges: rolling from today (schedules), whole
 * months from this month, or custom start/end days. */
export function ForecastRangeSelect({
  meta,
  start,
  end,
  onChange,
}: {
  meta: ForecastMeta;
  start: string;
  end: string;
  onChange: (patch: Partial<ForecastMeta>) => void;
}) {
  const { t } = useTranslation();
  const fromToday = meta.source !== 'tracking-budget';
  const current = monthUtils.currentMonth();
  const tfStart = meta.timeFrame?.start;
  const tfEnd = meta.timeFrame?.end;
  const monthsSpan =
    tfStart?.length === 7 && tfEnd?.length === 7 && tfStart === current
      ? monthUtils.differenceInCalendarMonths(tfEnd, tfStart) + 1
      : undefined;
  const value =
    fromToday && meta.monthsFromToday
      ? `t:${meta.monthsFromToday}`
      : monthsSpan && [1, 3, 6, 12, 24].includes(monthsSpan)
        ? `m:${monthsSpan}`
        : 'custom';
  const labels: Record<number, string> = {
    1: t('Next month'),
    3: t('Next 3 months'),
    6: t('Next 6 months'),
    12: t('Next year'),
    24: t('Next 2 years'),
  };
  const select =
    'h-8 rounded-lg bg-primary-soft px-2 text-[13px] font-semibold text-primary';
  const date =
    'h-8 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]';
  const setStatic = (s: string, e: string) =>
    onChange({
      monthsFromToday: undefined,
      timeFrame: { start: s, end: e, mode: 'static' },
      startDate: s.length === 7 ? monthUtils.firstDayOfMonth(s) : s,
      endDate: e.length === 7 ? monthUtils.lastDayOfMonth(e) : e,
    });
  return (
    <>
      <select
        aria-label={t('Forecast range')}
        className={select}
        value={value}
        onChange={e => {
          const [kind, n] = e.target.value.split(':');
          if (kind === 't') {
            onChange({ monthsFromToday: Number(n), timeFrame: undefined });
          } else if (kind === 'm') {
            setStatic(current, monthUtils.addMonths(current, Number(n) - 1));
          } else {
            setStatic(start, end);
          }
        }}
      >
        {fromToday && (
          <optgroup label={t('From today')}>
            {[1, 3, 6, 12].map(n => (
              <option key={n} value={`t:${n}`}>
                {labels[n]}
              </option>
            ))}
          </optgroup>
        )}
        <optgroup label={t('Whole months')}>
          {[1, 3, 6, 12, 24].map(n => (
            <option key={n} value={`m:${n}`}>
              {labels[n]}
            </option>
          ))}
        </optgroup>
        <option value="custom">
          <Trans>Custom range…</Trans>
        </option>
      </select>
      {value === 'custom' && (
        <>
          <DateInput
            aria-label={t('Start date')}
            className={date}
            value={start}
            max={end}
            onChange={v => v && setStatic(v, end)}
          />
          <DateInput
            aria-label={t('End date')}
            className={date}
            value={end}
            min={start}
            onChange={v => v && setStatic(start, v)}
          />
        </>
      )}
    </>
  );
}
