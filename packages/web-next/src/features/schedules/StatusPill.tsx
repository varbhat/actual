import { useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import type { ScheduleStatus } from '#lib/schedules';

const tone: Record<string, string> = {
  due: 'bg-underfunded-bg text-underfunded-ink',
  upcoming: 'bg-primary-soft text-primary',
  missed: 'bg-overspent-bg text-overspent-ink',
  paid: 'bg-funded-bg text-funded-ink',
  completed: 'bg-zero-bg text-zero-ink',
  scheduled: 'bg-zero-bg text-zero-ink',
};

export function StatusPill({ status }: { status: ScheduleStatus | undefined }) {
  const { t } = useTranslation();
  const labels: Record<string, string> = {
    due: t('Due'),
    upcoming: t('Upcoming'),
    missed: t('Missed'),
    paid: t('Paid'),
    completed: t('Completed'),
    scheduled: t('Scheduled'),
  };
  if (!status) return null;
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[12px] font-semibold',
        tone[status],
      )}
    >
      {labels[status] ?? status}
    </span>
  );
}
