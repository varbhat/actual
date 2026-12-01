import { Trans, useTranslation } from 'react-i18next';

import { TriangleAlert } from 'lucide-react';

import { Sheet } from './Sheet';

/** Desktop's `convert-to-schedule` warning when the date is beyond the upcoming window. */
export function ConvertToScheduleSheet({
  daysUntilTransaction,
  upcomingDays,
  onConfirm,
  onClose,
}: {
  daysUntilTransaction: number;
  upcomingDays: number;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Sheet opened onClose={onClose} title={t('Convert to Schedule')}>
      <div className="space-y-4 px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <p className="flex gap-2 rounded-xl bg-underfunded-bg p-3 text-[14px] leading-relaxed text-underfunded-ink">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            {t(
              'This transaction is {{count}} days away, which is beyond your configured upcoming length of {{upcomingDays}} days. The schedule preview will not be visible in your account until it gets closer to the date.',
              { count: daysUntilTransaction, upcomingDays },
            )}
          </span>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl bg-surface-2 font-semibold"
          >
            <Trans>Cancel</Trans>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onConfirm();
            }}
            className="h-12 flex-1 rounded-2xl bg-primary font-bold text-white"
          >
            <Trans>Convert to Schedule</Trans>
          </button>
        </div>
      </div>
    </Sheet>
  );
}
