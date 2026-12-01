import { useTranslation } from 'react-i18next';

import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';

import { cn } from '#components/ui/cn';

export function TrendBadge({ trend }: { trend: 'up' | 'down' | 'stable' }) {
  const { t } = useTranslation();
  const Icon =
    trend === 'up'
      ? ArrowUpRight
      : trend === 'down'
        ? ArrowDownRight
        : ArrowRight;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold',
        trend === 'up'
          ? 'bg-funded-bg text-funded-ink'
          : trend === 'down'
            ? 'bg-overspent-bg text-overspent-ink'
            : 'bg-zero-bg text-zero-ink',
      )}
    >
      <Icon className="size-3.5" />
      {trend === 'up'
        ? t('Improving')
        : trend === 'down'
          ? t('Declining')
          : t('Stable')}
    </span>
  );
}
