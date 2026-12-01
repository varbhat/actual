import { Trans } from 'react-i18next';

import { Button } from '#components/ui/Button';

/** Refill tops the balance up to the balance cap, so it needs a cap (as in Actual). */
export function RefillAutomation({
  hasLimitAutomation,
  onAddLimitAutomation,
}: {
  hasLimitAutomation: boolean;
  onAddLimitAutomation?: () => void;
}) {
  if (hasLimitAutomation) return null;
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-underfunded-bg/40 px-3 py-2 text-[13px] text-warning">
      <Trans>Add a balance limit automation to set the refill target.</Trans>
      {onAddLimitAutomation && (
        <Button size="sm" onClick={onAddLimitAutomation}>
          <Trans>Add balance limit</Trans>
        </Button>
      )}
    </div>
  );
}
