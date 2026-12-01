import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { Popover } from '#components/ui/Popover';
import { useBudgetBounds } from '#lib/data';
import { monthLabel } from '#lib/format';

export function MonthPicker({
  month,
  onPick,
}: {
  month: string;
  onPick: (m: string) => void;
}) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [year, setYear] = useState(() => Number(month.slice(0, 4)));
  const { data: bounds } = useBudgetBounds();
  const months = Array.from(
    { length: 12 },
    (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`,
  );
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      width={260}
      target={
        <button
          type="button"
          onClick={() => {
            setYear(Number(month.slice(0, 4)));
            setOpened(o => !o);
          }}
          className="flex items-center gap-1 text-[22px] leading-tight font-bold hover:text-primary"
        >
          {monthLabel(month)}
          <ChevronDown className="size-4 text-primary" strokeWidth={3} />
        </button>
      }
    >
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label={t('Previous year')}
          onClick={() => setYear(y => y - 1)}
          className="rounded-full p-1 text-primary hover:bg-primary-soft"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="font-bold">{year}</span>
        <button
          type="button"
          aria-label={t('Next year')}
          onClick={() => setYear(y => y + 1)}
          className="rounded-full p-1 text-primary hover:bg-primary-soft"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {months.map(m => {
          const outOfRange = bounds
            ? m < bounds.start || m > bounds.end
            : false;
          const selected = m === month;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setOpened(false);
                onPick(m);
              }}
              className={cn(
                'h-9 rounded-lg text-[13px] font-semibold',
                selected
                  ? 'bg-primary text-white'
                  : outOfRange
                    ? 'text-ink-faint hover:bg-surface-2'
                    : 'hover:bg-surface-2',
              )}
            >
              {monthLabel(m, 'MMM')}
            </button>
          );
        })}
      </div>
    </Popover>
  );
}
