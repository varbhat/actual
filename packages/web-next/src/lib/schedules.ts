// Schedules with their statuses (paid / due / upcoming / missed / completed),
// computed like desktop-client's useSchedules via loot-core's shared helpers.
import {
  getHasTransactionsQuery,
  getStatus,
} from '@actual-app/core/shared/schedules';
import type {
  RuleConditionEntity,
  ScheduleEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { q, runQuery, send } from './backend';
import { useSyncedPref } from './prefs';

export type ScheduleStatus = ReturnType<typeof getStatus>;

export function useSchedules() {
  const [upcomingLength] = useSyncedPref('upcomingScheduledTransactionLength');
  return useQuery({
    queryKey: ['schedules', 'transactions', 'rules', 'list', upcomingLength],
    queryFn: async () => {
      const schedules = await runQuery<ScheduleEntity[]>(
        q('schedules')
          .select('*')
          .filter({ $and: [{ '_account.closed': false }] }),
      );
      const rows = schedules.length
        ? await runQuery<TransactionEntity[]>(
            getHasTransactionsQuery(schedules),
          )
        : [];
      const hasTrans = new Set(rows.filter(Boolean).map(r => r.schedule));
      const statuses = new Map<string, ScheduleStatus>(
        schedules.map(s => [
          s.id,
          getStatus(
            s.next_date,
            s.completed,
            hasTrans.has(s.id),
            s.custom_upcoming_length ?? upcomingLength ?? '7',
          ),
        ]),
      );
      return { schedules, statuses };
    },
  });
}

export function useScheduleActions() {
  const queryClient = useQueryClient();
  const onSettled = () =>
    queryClient.invalidateQueries({ queryKey: ['schedules'] });
  return {
    create: useMutation({
      mutationFn: (v: {
        schedule: Partial<ScheduleEntity>;
        conditions: RuleConditionEntity[];
      }) => send('schedule/create', v),
      onSettled,
    }),
    update: useMutation({
      mutationFn: (v: {
        schedule: Partial<ScheduleEntity> & { id: string };
        conditions?: RuleConditionEntity[];
        resetNextDate?: boolean;
      }) => send('schedule/update', v),
      onSettled,
    }),
    remove: useMutation({
      mutationFn: (id: string) => send('schedule/delete', { id }),
      onSettled,
    }),
    skip: useMutation({
      mutationFn: (id: string) => send('schedule/skip-next-date', { id }),
      onSettled,
    }),
    post: useMutation({
      mutationFn: (v: string | { id: string; today?: boolean }) =>
        send(
          'schedule/post-transaction',
          typeof v === 'string' ? { id: v, today: true } : v,
        ),
      onSettled,
    }),
  };
}
