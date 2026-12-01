// Does a schedule's rule do more than the schedule editor can show?
// Same check as desktop's useScheduleEdit ("set-schedule").
import { extractScheduleConds } from '@actual-app/core/shared/schedules';
import type { ScheduleEntity } from '@actual-app/core/types/models';

export function hasCustomRule(
  schedule: Pick<ScheduleEntity, '_conditions' | '_actions'>,
): boolean {
  const conditions = schedule._conditions ?? [];
  const known = new Set<unknown>(
    Object.values(extractScheduleConds(conditions)),
  );
  return (
    conditions.some(c => !known.has(c)) ||
    (schedule._actions ?? []).some(a => a.op !== 'link-schedule')
  );
}
