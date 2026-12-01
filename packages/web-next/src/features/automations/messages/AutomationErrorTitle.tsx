import { Trans } from 'react-i18next';

import type { AutomationErrorKind } from '#features/automations/validateAutomation';

export function AutomationErrorTitle({
  error,
}: {
  error: AutomationErrorKind;
}) {
  switch (error.kind) {
    case 'schedule-not-found':
      return <Trans>Schedule not found</Trans>;
    case 'refill-no-cap':
      return <Trans>Refill needs a balance cap</Trans>;
    case 'limit-no-contributor':
      return <Trans>Balance cap needs a contributing automation</Trans>;
    case 'percentage-out-of-range':
      return <Trans>Percentage out of range</Trans>;
    case 'percentage-no-source':
      return <Trans>Source category missing</Trans>;
    case 'by-no-month':
      return <Trans>Target month missing</Trans>;
    case 'by-negative-amount':
      return <Trans>Target amount is negative</Trans>;
    case 'by-target-past':
      return <Trans>Target month has passed</Trans>;
    case 'spend-no-from':
      return <Trans>Early-spending month missing</Trans>;
    case 'spend-from-after-target':
      return <Trans>Early spending starts after target</Trans>;
    case 'percentage-source-not-found':
      return <Trans>Source category not recognised</Trans>;
    case 'adjustment-out-of-range':
      return <Trans>Adjustment out of range</Trans>;
    default:
      error satisfies never;
      return null;
  }
}
