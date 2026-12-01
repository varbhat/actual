import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// YNAB-style date range pill: ‹ 📅 Nov 2026 – Dec 2026 › with presets.
import * as monthUtils from '@actual-app/core/shared/months';
import type { TimeFrame } from '@actual-app/core/types/models';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { Popover } from '#components/ui/Popover';
import { Segmented } from '#components/ui/Segmented';
import { monthLabel } from '#lib/format';
import { useFormatDate } from '#lib/useFormatDate';

import {
  endDayOf,
  isDayRange,
  matchPreset,
  presetTimeFrame,
  RANGE_PRESETS,
  shiftRange,
  startDayOf,
} from './range';
import type { MonthRange } from './range';

type Custom = MonthRange & { unit: 'month' | 'day'; live: boolean };

export function RangePicker({
  value,
  range,
  onChange,
  earliest,
  allowDays = false,
}: {
  value: TimeFrame | undefined;
  range: MonthRange | null;
  onChange: (tf: TimeFrame) => void;
  earliest: string;
  /** Offer day-level custom ranges (desktop's month/day picker). */
  allowDays?: boolean;
}) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState<Custom | null>(null);
  const labels: Record<string, string> = {
    thisMonth: t('This month'),
    last3: t('Last 3 months'),
    last6: t('Last 6 months'),
    last12: t('Last 12 months'),
    yearToDate: t('Year to date'),
    lastMonth: t('Last month'),
    lastYear: t('Last year'),
    priorYearToDate: t('Prior year to date'),
    currentQuarter: t('Current quarter'),
    previousQuarter: t('Previous quarter'),
    full: t('All time'),
  };
  const active = value ? matchPreset(value) : undefined;
  const shift = (dir: 1 | -1) => {
    if (!range) return;
    onChange({ ...shiftRange(range, dir), mode: 'static' });
  };
  const openCustom = () => {
    const r = range ?? {
      start: monthUtils.currentMonth(),
      end: monthUtils.currentMonth(),
    };
    const unit = allowDays && isDayRange(r) ? 'day' : 'month';
    setCustom({
      unit,
      start: unit === 'day' ? r.start : monthUtils.getMonth(r.start),
      end: unit === 'day' ? r.end : monthUtils.getMonth(r.end),
      live: value?.mode === 'sliding-window',
    });
  };
  const setUnit = (unit: 'month' | 'day') =>
    setCustom(c =>
      !c || c.unit === unit
        ? c
        : unit === 'day'
          ? { ...c, unit, start: startDayOf(c.start), end: endDayOf(c.end) }
          : {
              ...c,
              unit,
              start: monthUtils.getMonth(c.start),
              end: monthUtils.getMonth(c.end),
            },
    );
  const months = monthUtils
    .rangeInclusive(
      earliest || monthUtils.currentMonth(),
      monthUtils.addMonths(monthUtils.currentMonth(), 12),
    )
    .reverse();
  const label = (bound: string) =>
    bound.length === 10 ? formatDate(bound) : monthLabel(bound);
  const text = range
    ? range.start === range.end
      ? label(range.start)
      : `${label(range.start)} – ${label(range.end)}`
    : '…';
  return (
    <div className="inline-flex h-8 items-center rounded-lg bg-primary-soft text-[13px] text-primary">
      <button
        type="button"
        aria-label={t('Previous period')}
        onClick={() => shift(-1)}
        className="h-full rounded-l-lg px-1.5 hover:bg-primary-soft-hover"
      >
        <ChevronLeft className="size-4" />
      </button>
      <Popover
        opened={open}
        onChange={setOpen}
        width={300}
        target={
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            className="flex h-full items-center gap-1.5 px-2 font-semibold hover:bg-primary-soft-hover"
          >
            <Calendar className="size-4" />
            {text}
          </button>
        }
      >
        {custom ? (
          <div className="space-y-3 text-[13px]">
            {allowDays && (
              <Segmented
                value={custom.unit}
                onChange={setUnit}
                label={t('Select by')}
                fullWidth
                options={[
                  { value: 'month', label: t('Month') },
                  { value: 'day', label: t('Day') },
                ]}
              />
            )}
            <div className="grid grid-cols-2 gap-2">
              {(['start', 'end'] as const).map(k => (
                <label key={k} className="space-y-1">
                  <span className="block text-[12px] font-semibold text-ink-muted">
                    {custom.unit === 'day'
                      ? k === 'start'
                        ? t('Start date')
                        : t('End date')
                      : k === 'start'
                        ? t('Start month')
                        : t('End month')}
                  </span>
                  {custom.unit === 'day' ? (
                    <DateInput
                      value={custom[k]}
                      min={earliest ? `${earliest}-01` : undefined}
                      onChange={v => v && setCustom({ ...custom, [k]: v })}
                      className="h-8 w-full rounded-lg border border-line-strong bg-canvas px-1.5"
                    />
                  ) : (
                    <select
                      value={custom[k]}
                      onChange={e =>
                        setCustom({ ...custom, [k]: e.target.value })
                      }
                      className="h-8 w-full rounded-lg border border-line-strong bg-canvas px-2"
                    >
                      {months.map(m => (
                        <option key={m} value={m}>
                          {monthLabel(m)}
                        </option>
                      ))}
                    </select>
                  )}
                </label>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={custom.live}
                onChange={e => setCustom({ ...custom, live: e.target.checked })}
                className="size-4 accent-[var(--color-primary)]"
              />
              <span>
                <Trans>Live</Trans>
                <span className="block text-[12px] text-ink-muted">
                  {custom.unit === 'day'
                    ? t('Keeps the same number of days, ending today')
                    : t('Keeps the same number of months, ending this month')}
                </span>
              </span>
            </label>
            <div className="flex justify-end gap-2">
              <Button size="sm" onClick={() => setCustom(null)}>
                <Trans>Cancel</Trans>
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const [s, e] =
                    custom.start <= custom.end
                      ? [custom.start, custom.end]
                      : [custom.end, custom.start];
                  onChange({
                    start: s,
                    end: e,
                    mode: custom.live ? 'sliding-window' : 'static',
                  });
                  setCustom(null);
                  setOpen(false);
                }}
              >
                <Trans>Apply</Trans>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1">
            {RANGE_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onChange(presetTimeFrame(p));
                  setOpen(false);
                }}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-left text-[13px] hover:bg-primary-soft',
                  active?.id === p.id &&
                    'bg-primary-soft font-semibold text-primary',
                )}
              >
                {labels[p.id]}
              </button>
            ))}
            <button
              type="button"
              onClick={openCustom}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-left text-[13px] hover:bg-primary-soft',
                value &&
                  !active &&
                  'bg-primary-soft font-semibold text-primary',
              )}
            >
              <Trans>Custom…</Trans>
            </button>
          </div>
        )}
      </Popover>
      <button
        type="button"
        aria-label={t('Next period')}
        onClick={() => shift(1)}
        className="h-full rounded-r-lg px-1.5 hover:bg-primary-soft-hover"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
