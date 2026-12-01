import { Trans } from 'react-i18next';

import type { AutomationErrorKind } from '#features/automations/validateAutomation';

export function AutomationErrorDetail({
  error,
}: {
  error: AutomationErrorKind;
}) {
  switch (error.kind) {
    case 'schedule-not-found':
      return (
        <Trans>
          Pick an existing schedule, or create one in Schedules. This automation
          can&rsquo;t run until it&rsquo;s linked to a schedule.
        </Trans>
      );
    case 'refill-no-cap':
      return (
        <Trans>
          Refill automations must have a &ldquo;Balance cap&rdquo; automation
          added to use as the target.
        </Trans>
      );
    case 'limit-no-contributor':
      return (
        <Trans>
          A balance cap on its own does nothing. Add a contributing automation
          (such as a fixed amount, save by date, or whatever is left) so the cap
          has something to clamp.
        </Trans>
      );
    case 'percentage-out-of-range':
      return <Trans>Set a value greater than 0% and at most 100%.</Trans>;
    case 'percentage-no-source':
      return (
        <Trans>
          Percentage automations need a source category to calculate against.
        </Trans>
      );
    case 'by-no-month':
      return (
        <Trans>
          Goals by date need a target month. Pick when you want this fully
          funded.
        </Trans>
      );
    case 'by-negative-amount':
      return (
        <Trans>
          Goals by date need a positive amount. Enter how much you want saved by
          the target month.
        </Trans>
      );
    case 'by-target-past':
      return (
        <Trans>
          This target isn&rsquo;t funded in later months. Delete it once
          you&rsquo;re done with it, or pick a future month or make it repeat to
          keep saving.
        </Trans>
      );
    case 'spend-no-from':
      return (
        <Trans>
          Early-spending templates need a start month. Pick when you want
          spending to begin.
        </Trans>
      );
    case 'spend-from-after-target':
      return (
        <Trans>
          The early-spending month must be the same as or earlier than the
          target month, since it marks when spending begins.
        </Trans>
      );
    case 'percentage-source-not-found':
      return (
        <Trans>
          The selected source &ldquo;{{ source: error.source }}&rdquo; is not a
          known income category.
        </Trans>
      );
    case 'adjustment-out-of-range':
      return (
        <Trans>
          A percentage decrease must be under 100% and an increase at most
          1000%.
        </Trans>
      );
    default:
      error satisfies never;
      return null;
  }
}
