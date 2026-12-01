import { Trans, useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { monthUtils } from '#lib/format';

import { MonthNote } from './MonthNote';
import { MonthPicker } from './MonthPicker';
import { RoundArrow } from './RoundArrow';

export function MonthHeader({ month }: { month: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const go = (m: string) =>
    void navigate({ to: '/budget/$month', params: { month: m } });
  const current = monthUtils.currentMonth();
  return (
    <div data-tour="month-picker" className="flex items-center gap-2">
      <RoundArrow
        label={t('Previous month')}
        onClick={() => go(monthUtils.prevMonth(month))}
      >
        <ChevronLeft className="size-5" />
      </RoundArrow>
      <div className="min-w-[132px]">
        <MonthPicker month={month} onPick={go} />
        <MonthNote month={month} />
      </div>
      <RoundArrow
        label={t('Next month')}
        onClick={() => go(monthUtils.nextMonth(month))}
      >
        <ChevronRight className="size-5" />
      </RoundArrow>
      {month !== current && (
        <Button size="sm" onClick={() => go(current)}>
          <Trans>Today</Trans>
        </Button>
      )}
    </div>
  );
}
