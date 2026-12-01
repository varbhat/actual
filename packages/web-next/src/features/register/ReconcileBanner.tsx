import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { formatMoney } from '#lib/format';

/** Lavender banner across the register while reconciling (YNAB). */
export function ReconcileBanner({
  cleared,
  target,
  onCancel,
  onCreateAdjustment,
  onDone,
}: {
  cleared: number;
  target: number;
  onCancel: () => void;
  onCreateAdjustment: (diff: number) => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const diff = target - cleared;
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-line bg-primary-soft px-6 py-2.5 text-[13px]">
      {diff === 0 ? (
        <span>
          {t(
            'All reconciled! Your cleared balance matches your bank balance of {{amount}}.',
            { amount: formatMoney(target) },
          )}
        </span>
      ) : (
        <span>
          {t(
            'Your cleared balance {{cleared}} needs {{diff}} to match your bank balance of {{target}}.',
            {
              cleared: formatMoney(cleared),
              diff: formatMoney(diff, { sign: true }),
              target: formatMoney(target),
            },
          )}
        </span>
      )}
      <div className="ml-auto flex gap-2">
        <Button onClick={onCancel}>
          <Trans>Cancel</Trans>
        </Button>
        {diff !== 0 && (
          <Button variant="primary" onClick={() => onCreateAdjustment(diff)}>
            <Trans>Create reconciliation transaction</Trans>
          </Button>
        )}
        {diff === 0 && (
          <Button variant="primary" onClick={onDone}>
            <Trans>Done reconciling</Trans>
          </Button>
        )}
      </div>
    </div>
  );
}
