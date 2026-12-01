import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

// Date field. Pointer devices get Mantine's DateInput: type a date in the
// budget's date format (or pick it from a calendar that starts on the budget's
// first day of the week). Touch devices keep the native date input, whose OS
// picker (iOS wheel / Android calendar sheet) beats any in-page calendar on a
// phone. Either way the value is a `yyyy-MM-dd` string ('' when empty), like
// the native input it replaces.
import { DateInput as MDateInput } from '@mantine/dates';
import type { DayOfWeek } from '@mantine/dates';
import { useMediaQuery } from '@mantine/hooks';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useSyncedPrefs } from '#lib/prefs';
import { useAutoFocus } from '#lib/useAutoFocus';
import { useFormatDate } from '#lib/useFormatDate';

import { cn } from './cn';
import { parseDateInput } from './parseDateInput';

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  'aria-label'?: string;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  /** When set, clearing the text keeps the last date instead of emitting ''. */
  required?: boolean;
  min?: string;
  max?: string;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
};

export function DateInput({
  value,
  onChange,
  className,
  'aria-label': ariaLabel,
  placeholder,
  autoFocus,
  disabled,
  required,
  min,
  max,
  onKeyDown,
}: Props) {
  const { i18n } = useTranslation();
  const { dateFormat = 'MM/dd/yyyy', firstDayOfWeekIdx = '0' } =
    useSyncedPrefs();
  const formatDate = useFormatDate();
  const focusRef = useAutoFocus<HTMLInputElement>(!!autoFocus);
  const touch = useMediaQuery('(pointer: coarse)', false, {
    getInitialValueInEffect: false,
  });

  if (touch) {
    return (
      <input
        type="date"
        aria-label={ariaLabel}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={className}
        placeholder={placeholder}
        ref={focusRef}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
        onKeyDown={onKeyDown}
      />
    );
  }

  const label = (d: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(i18n.language, opts).format(dayjs(d).toDate());

  return (
    <MDateInput
      value={value || null}
      onChange={v => onChange(v ?? '')}
      valueFormat={formatDate}
      dateParser={text => parseDateInput(text, dateFormat)}
      allowDeselect={!required}
      firstDayOfWeek={WEEK_DAYS[Number(firstDayOfWeekIdx)] ?? 0}
      minDate={min}
      maxDate={max}
      previousIcon={<ChevronLeft className="size-4" />}
      nextIcon={<ChevronRight className="size-4" />}
      monthLabelFormat={d => label(d, { month: 'long', year: 'numeric' })}
      weekdayFormat={d => label(d, { weekday: 'narrow' })}
      monthsListFormat={d => label(d, { month: 'short' })}
      aria-label={ariaLabel}
      placeholder={placeholder ?? dateFormat.toUpperCase()}
      ref={focusRef}
      disabled={disabled}
      onKeyDown={onKeyDown}
      popoverProps={{
        withinPortal: true,
        zIndex: 460,
        classNames: {
          dropdown:
            'absolute z-[460] rounded-xl border border-line bg-canvas p-3 text-ink shadow-pop',
        },
      }}
      classNames={{
        // Wrappers stay out of layout so `className` styles the input exactly
        // like the native input it replaces.
        root: 'contents',
        wrapper: 'contents',
        input: className,
        calendarHeader: 'mb-2 flex items-center gap-1',
        calendarHeaderControl:
          'inline-flex size-7 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-2 hover:text-ink data-[disabled]:opacity-30',
        calendarHeaderControlIcon: 'size-3.5',
        calendarHeaderLevel:
          'h-7 flex-1 rounded-lg px-2 text-[13px] font-semibold hover:bg-surface-2',
        monthThead: '',
        weekday:
          'pb-1 text-center text-[11px] font-semibold text-ink-faint uppercase',
        monthCell: 'p-0',
        day: cn(
          'size-8 rounded-lg text-center text-[13px] tabular-nums hover:bg-surface-2',
          'data-[outside]:text-ink-faint data-[today]:font-bold data-[today]:text-primary',
          'data-[selected]:bg-primary data-[selected]:text-white! data-[disabled]:opacity-30',
        ),
        monthsList: 'w-full',
        yearsList: 'w-full',
        monthsListCell: 'p-0.5',
        yearsListCell: 'p-0.5',
        monthsListControl:
          'h-9 w-full rounded-lg text-[13px] hover:bg-surface-2 data-[selected]:bg-primary data-[selected]:text-white',
        yearsListControl:
          'h-9 w-full rounded-lg text-[13px] hover:bg-surface-2 data-[selected]:bg-primary data-[selected]:text-white',
      }}
    />
  );
}

const WEEK_DAYS = [0, 1, 2, 3, 4, 5, 6] satisfies DayOfWeek[];
