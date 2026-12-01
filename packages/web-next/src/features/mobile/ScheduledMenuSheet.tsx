import { Trans, useTranslation } from 'react-i18next';

import {
  extractScheduleConds,
  scheduleIsRecurring,
} from '@actual-app/core/shared/schedules';
import type { ScheduleEntity } from '@actual-app/core/types/models';
import {
  CalendarCheck,
  CalendarClock,
  CircleCheck,
  Send,
  SkipForward,
} from 'lucide-react';

import { toast } from '#components/ui/Toast';
import { useScheduleActions } from '#lib/schedules';
import { useFormatDate } from '#lib/useFormatDate';

import { Sheet } from './Sheet';
import { SheetItem } from './SheetItem';

/** Desktop mobile's `scheduled-transaction-menu`: post, post today, skip or complete. */
export function ScheduledMenuSheet({
  schedule,
  onClose,
  onView,
}: {
  schedule: ScheduleEntity;
  onClose: () => void;
  onView: () => void;
}) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const actions = useScheduleActions();
  // Desktop: skip only recurring schedules, complete only one-offs.
  const recurring = scheduleIsRecurring(
    extractScheduleConds(schedule._conditions).date,
  );
  const run = (fn: () => Promise<unknown>, done: string) => () => {
    onClose();
    void fn().then(() => toast(done, { tone: 'success' }));
  };
  const icon = 'size-5';
  return (
    <Sheet opened onClose={onClose} title={schedule.name || t('Schedule')}>
      <div className="px-5 pb-2 text-center">
        <div className="text-[12px] text-ink-muted">
          <Trans>Scheduled date</Trans>
        </div>
        <div className="text-[16px] font-semibold">
          {schedule.next_date ? formatDate(schedule.next_date) : ''}
        </div>
      </div>
      <div className="pb-[max(12px,env(safe-area-inset-bottom))]">
        <SheetItem
          icon={<Send className={icon} />}
          onClick={run(
            () => actions.post.mutateAsync({ id: schedule.id, today: false }),
            t('Transaction posted'),
          )}
        >
          <Trans>Post transaction</Trans>
        </SheetItem>
        <SheetItem
          icon={<CalendarCheck className={icon} />}
          onClick={run(
            () => actions.post.mutateAsync({ id: schedule.id, today: true }),
            t('Transaction posted'),
          )}
        >
          <Trans>Post transaction today</Trans>
        </SheetItem>
        {recurring ? (
          <SheetItem
            icon={<SkipForward className={icon} />}
            onClick={run(
              () => actions.skip.mutateAsync(schedule.id),
              t('Skipped next scheduled date'),
            )}
          >
            <Trans>Skip next scheduled date</Trans>
          </SheetItem>
        ) : (
          <SheetItem
            icon={<CircleCheck className={icon} />}
            onClick={run(
              () =>
                actions.update.mutateAsync({
                  schedule: { id: schedule.id, completed: true },
                }),
              t('Schedule completed'),
            )}
          >
            <Trans>Mark as completed</Trans>
          </SheetItem>
        )}
        <SheetItem
          icon={<CalendarClock className={icon} />}
          onClick={() => {
            onClose();
            onView();
          }}
        >
          <Trans>View schedule</Trans>
        </SheetItem>
      </div>
    </Sheet>
  );
}
