import { Trans } from 'react-i18next';

import type { AutomationErrorKind } from '#features/automations/validateAutomation';

export function AutomationErrorShort({
  error,
}: {
  error: AutomationErrorKind;
}) {
  switch (error.kind) {
    case 'schedule-not-found':
      return error.name ? (
        <Trans>No schedule named &ldquo;{{ name: error.name }}&rdquo;</Trans>
      ) : (
        <Trans>Pick a schedule</Trans>
      );
    case 'refill-no-cap':
      return <Trans>Add a balance cap</Trans>;
    case 'limit-no-contributor':
      return <Trans>Add an automation that contributes funds</Trans>;
    case 'percentage-out-of-range':
      return (
        <Trans>{{ percent: error.percent }}% must be between 0 and 100</Trans>
      );
    case 'percentage-no-source':
      return <Trans>Pick a source category</Trans>;
    case 'by-no-month':
      return <Trans>Pick a target month</Trans>;
    case 'by-negative-amount':
      return <Trans>Enter a positive amount</Trans>;
    case 'by-target-past':
      return <Trans>Target month has passed</Trans>;
    case 'spend-no-from':
      return <Trans>Pick an early-spending start month</Trans>;
    case 'spend-from-after-target':
      return <Trans>Early spending must start before the target</Trans>;
    case 'percentage-source-not-found':
      return <Trans>Pick a valid income category</Trans>;
    case 'adjustment-out-of-range':
      return <Trans>Adjustment out of range</Trans>;
    default:
      error satisfies never;
      return null;
  }
}
