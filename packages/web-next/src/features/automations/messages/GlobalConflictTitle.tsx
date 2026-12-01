import { Trans } from 'react-i18next';

import type { GlobalConflictKind } from '#features/automations/validateAutomation';

export function GlobalConflictTitle({
  conflict,
}: {
  conflict: GlobalConflictKind;
}) {
  switch (conflict.kind) {
    case 'over-income':
      return <Trans>Automations will demand more than income</Trans>;
    case 'percent-over-100':
      return (
        <Trans>
          Percent automations total {{ total: Math.round(conflict.total) }}% of
          income
        </Trans>
      );
    case 'schedule-priority-mismatch':
      return (
        <Trans>
          All <i>cover schedule</i> and <i>save by date</i> automations must use
          the same priority
        </Trans>
      );
    default:
      conflict satisfies never;
      return null;
  }
}
