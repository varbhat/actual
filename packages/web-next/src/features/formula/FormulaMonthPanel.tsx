import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { monthLabel } from '#lib/format';

/** Year + month grid used to pick a BUDGET_QUERY timeframe badge's month. */
export function FormulaMonthPanel({
  value,
  onSelect,
}: {
  value: string;
  onSelect: (month: string) => void;
}) {
  const { t } = useTranslation();
  const [year, setYear] = useState(() => Number(value.slice(0, 4)));
  const months = Array.from(
    { length: 12 },
    (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`,
  );
  return (
    <div className="p-2">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label={t('Previous')}
          onClick={() => setYear(y => y - 1)}
          className="rounded-lg p-1 text-ink-muted hover:bg-surface"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-[14px] font-bold tabular-nums">{year}</span>
        <button
          type="button"
          aria-label={t('Next')}
          onClick={() => setYear(y => y + 1)}
          className="rounded-lg p-1 text-ink-muted hover:bg-surface"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {months.map(m => (
          <button
            key={m}
            type="button"
            onClick={() => onSelect(m)}
            className={cn(
              'rounded-lg py-1.5 text-[13px] hover:bg-surface',
              m === value && 'bg-primary text-white hover:bg-primary-hover',
            )}
          >
            {monthLabel(m, 'MMM')}
          </button>
        ))}
      </div>
    </div>
  );
}
