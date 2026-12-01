import { Trans } from 'react-i18next';

import type { RecurConfig } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { sendChecked } from '#lib/backend';
import { useFormatDate } from '#lib/useFormatDate';

/** Next occurrences of a recurrence (schedule/get-upcoming-dates). */
export function UpcomingDates({ config }: { config: RecurConfig }) {
  const formatDate = useFormatDate();
  const { data: dates = [] } = useQuery({
    queryKey: ['schedule-preview', config],
    queryFn: async () =>
      ((await sendChecked('schedule/get-upcoming-dates', {
        config,
        count: 4,
      })) as string[] | null) ?? [],
  });
  if (!dates.length) return null;
  return (
    <p className="text-[12px] text-ink-muted">
      <Trans>Upcoming dates</Trans>: {dates.map(d => formatDate(d)).join(' · ')}
    </p>
  );
}
