import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Upcoming / due / missed schedules shown above the register, like Actual's
// preview transactions, as YNAB's collapsible "Scheduled transactions" band.
import {
  extractScheduleConds,
  scheduleIsRecurring,
} from '@actual-app/core/shared/schedules';
import type {
  AccountEntity,
  ScheduleEntity,
} from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import {
  CalendarClock,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
} from 'lucide-react';

import { cn } from '#components/ui/cn';
import { Menu } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { ScheduleEditorDialog } from '#features/schedules/ScheduleEditorDialog';
import { StatusPill } from '#features/schedules/StatusPill';
import { send } from '#lib/backend';
import { formatMoney } from '#lib/format';
import { useScheduleActions, useSchedules } from '#lib/schedules';
import { useLocalState } from '#lib/ui-state';
import { useFormatDate } from '#lib/useFormatDate';

import { comparePreviews, scheduleMoveTarget } from './reorder';
import type { DropPos } from './reorder';
import type { Lookups } from './useLookups';

export function ScheduledPreview({
  accountId,
  accounts,
  lookups,
}: {
  accountId: string | null;
  accounts: AccountEntity[];
  lookups: Lookups;
}) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { data } = useSchedules();
  const actions = useScheduleActions();
  const queryClient = useQueryClient();
  const [viewing, setViewing] = useState<ScheduleEntity | null>(null);
  // Drag to reorder previews of the same day (desktop's `schedule/move`).
  const [dragId, setDragId] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string; pos: DropPos } | null>(null);
  const [collapsed, setCollapsed] = useLocalState(
    'register-scheduled-collapsed',
    false,
  );
  const onBudget = new Set(accounts.filter(a => !a.offbudget).map(a => a.id));
  const rows = (data?.schedules ?? [])
    .filter(
      s =>
        !s.completed &&
        ['due', 'upcoming', 'missed'].includes(data?.statuses.get(s.id) ?? ''),
    )
    .filter(s =>
      accountId
        ? s._account === accountId
        : !accountId || onBudget.has(s._account),
    )
    .map(s => ({
      s,
      id: s.id,
      next_date: s.next_date,
      sort_order: s.sort_order,
      amount: amountOf(s),
    }))
    .sort(comparePreviews);
  if (!rows.length) return null;
  return (
    <div className="border-b border-line bg-band">
      <button
        type="button"
        aria-expanded={!collapsed}
        onClick={() => setCollapsed(!collapsed)}
        className="flex h-9 w-full items-center gap-2 px-4 text-[13px] font-semibold text-ink-muted hover:text-ink"
      >
        <CalendarClock className="size-4 text-primary" />
        <Trans>Scheduled transactions</Trans>
        <span className="rounded-full bg-surface-2 px-1.5 text-[11px]">
          {rows.length}
        </span>
        {collapsed ? (
          <ChevronRight className="size-4" />
        ) : (
          <ChevronDown className="size-4" />
        )}
      </button>
      {!collapsed &&
        rows.map(({ s, amount }) => {
          const dragged = rows.find(r => r.id === dragId);
          const canDrop =
            !!dragged &&
            dragged.id !== s.id &&
            dragged.next_date === s.next_date;
          const indicator = drop?.id === s.id ? drop.pos : null;
          const status = data?.statuses.get(s.id);
          // Desktop: skip only recurring schedules, complete only one-offs.
          const recurring = scheduleIsRecurring(
            extractScheduleConds(s._conditions).date,
          );
          return (
            <div
              key={s.id}
              draggable
              onDragStart={e => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', s.id);
                setDragId(s.id);
              }}
              onDragOver={
                canDrop
                  ? e => {
                      e.preventDefault();
                      const r = e.currentTarget.getBoundingClientRect();
                      const pos: DropPos =
                        e.clientY < r.top + r.height / 2 ? 'before' : 'after';
                      if (drop?.id !== s.id || drop.pos !== pos) {
                        setDrop({ id: s.id, pos });
                      }
                    }
                  : undefined
              }
              onDrop={e => {
                e.preventDefault();
                const move =
                  dragId && drop
                    ? scheduleMoveTarget(rows, dragId, drop.id, drop.pos)
                    : undefined;
                const id = dragId;
                setDragId(null);
                setDrop(null);
                if (move && id) {
                  void send('schedule/move', {
                    id,
                    targetId: move.targetId,
                  }).then(() =>
                    queryClient.invalidateQueries({
                      queryKey: ['schedules'],
                    }),
                  );
                }
              }}
              onDragEnd={() => {
                setDragId(null);
                setDrop(null);
              }}
              className={cn(
                'relative flex h-10 items-center gap-3 border-t border-line/60 px-4 text-[13px] text-ink-muted italic',
                dragId === s.id && 'opacity-50',
              )}
            >
              {indicator && (
                <div
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-primary',
                    indicator === 'before' ? 'top-0' : 'bottom-0',
                  )}
                />
              )}
              <span className="w-24 shrink-0 pl-6 tabular-nums">
                {s.next_date ? formatDate(s.next_date) : ''}
              </span>
              <span className="min-w-0 flex-1 truncate not-italic">
                {s._payee ? lookups.payees.get(s._payee)?.name : (s.name ?? '')}
                {!accountId && (
                  <span className="ml-2 text-ink-faint">
                    {lookups.accounts.get(s._account)?.name}
                  </span>
                )}
              </span>
              {(status === 'missed' || status === 'due') && (
                <StatusPill status={status} />
              )}
              <span className="w-28 text-right tabular-nums not-italic">
                <span className="privacy-blur">{formatMoney(amount)}</span>
              </span>
              <Menu
                position="bottom-end"
                width={240}
                target={
                  <button
                    type="button"
                    aria-label={t('Scheduled transaction actions')}
                    className="rounded p-1 text-ink-muted not-italic hover:bg-surface-2"
                  >
                    <MoreHorizontal className="size-4" />
                  </button>
                }
              >
                <MenuItem
                  onClick={() => actions.post.mutate({ id: s.id, today: true })}
                >
                  <Trans>Post transaction today</Trans>
                </MenuItem>
                <MenuItem
                  onClick={() =>
                    actions.post.mutate({ id: s.id, today: false })
                  }
                >
                  <Trans>Post transaction</Trans>
                </MenuItem>
                {recurring ? (
                  <MenuItem onClick={() => actions.skip.mutate(s.id)}>
                    <Trans>Skip next scheduled date</Trans>
                  </MenuItem>
                ) : (
                  <MenuItem
                    onClick={() =>
                      actions.update.mutate({
                        schedule: { id: s.id, completed: true },
                      })
                    }
                  >
                    <Trans>Mark as completed</Trans>
                  </MenuItem>
                )}
                <MenuItem onClick={() => setViewing(s)}>
                  <Trans>View schedule</Trans>
                </MenuItem>
              </Menu>
            </div>
          );
        })}
      <ScheduleEditorDialog
        schedule={viewing}
        opened={!!viewing}
        onClose={() => setViewing(null)}
      />
    </div>
  );
}

function amountOf(s: ScheduleEntity) {
  return typeof s._amount === 'number'
    ? s._amount
    : Math.round((s._amount.num1 + s._amount.num2) / 2);
}
