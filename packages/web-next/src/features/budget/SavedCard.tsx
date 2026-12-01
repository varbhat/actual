import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import type { BudgetMonth } from '#lib/budget';
import { formatMoney } from '#lib/format';

export function SavedCard({ data }: { data?: BudgetMonth }) {
  const { t } = useTranslation();
  const saved = data?.get('real-saved') ?? 0;
  const projected = data?.get('total-saved') ?? 0;
  return (
    <div
      className={cn(
        'flex h-[52px] items-center gap-6 rounded-xl px-4',
        saved >= 0
          ? 'bg-rta text-rta-ink'
          : 'bg-rta-negative text-overspent-ink',
      )}
    >
      <div className="leading-tight">
        <div className="text-[20px] font-bold tabular-nums">
          <span className="privacy-blur">{formatMoney(saved)}</span>
        </div>
        <div className="text-[12px] font-medium">
          {saved >= 0 ? t('Saved') : t('Overspent')}
        </div>
      </div>
      <div className="text-[12px] leading-tight">
        <div className="opacity-80">
          <Trans>Projected savings</Trans>
        </div>
        <div className="font-semibold tabular-nums">
          <span className="privacy-blur">{formatMoney(projected)}</span>
        </div>
      </div>
    </div>
  );
}
