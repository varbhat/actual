import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { getScheduledAmount } from '@actual-app/core/shared/schedules';
import type { ScheduleEntity } from '@actual-app/core/types/models';
import {
  CalendarClock,
  CirclePlus,
  MoreHorizontal,
  Repeat,
  ScanSearch,
} from 'lucide-react';

import { PageHeader } from '#components/shell/PageHeader';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { IconButton } from '#components/ui/IconButton';
import { Menu, MenuDivider } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { useNameLookups } from '#features/rules/useNameLookups';
import { formatMoney } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';
import { useScheduleActions, useSchedules } from '#lib/schedules';
import { useLocalState } from '#lib/ui-state';
import { useFormatDate } from '#lib/useFormatDate';

import { DiscoverDialog } from './DiscoverDialog';
import { ScheduleEditorDialog } from './ScheduleEditorDialog';
import { StatusPill } from './StatusPill';
import { UpcomingLengthSelect } from './UpcomingLengthSelect';

export function SchedulesPage() {
  const { t } = useTranslation();
  const { data } = useSchedules();
  const actions = useScheduleActions();
  const names = useNameLookups();
  const formatDate = useFormatDate();
  const [editing, setEditing] = useState<ScheduleEntity | null | 'new'>(null);
  const [search, setSearch] = useState('');
  const [showCompleted, setShowCompleted] = useLocalState(
    'schedules.showCompleted',
    false,
  );
  const [discovering, setDiscovering] = useState(false);
  const [upcoming, setUpcoming] = useSyncedPref(
    'upcomingScheduledTransactionLength',
  );
  const needle = search.trim().toLowerCase();
  const schedules = [...(data?.schedules ?? [])]
    .filter(s => showCompleted || !s.completed)
    .filter(
      s =>
        !needle ||
        [
          s.name ?? '',
          s._payee ? names.payee(s._payee) : '',
          s._account ? names.account(s._account) : '',
        ].some(x => x.toLowerCase().includes(needle)),
    )
    .sort((a, b) =>
      a.completed === b.completed
        ? (a.next_date ?? '').localeCompare(b.next_date ?? '')
        : a.completed
          ? 1
          : -1,
    );
  // Desktop's ScheduleAmountCell: a muted "~" (approx) / "±" (between, at
  // the midpoint) marker, then the unsigned amount with "+" for deposits.
  const amountCell = (s: ScheduleEntity) => {
    const num = getScheduledAmount(s._amount);
    const text = formatMoney(Math.abs(num));
    const approx = s._amountOp === 'isapprox';
    const between =
      s._amountOp === 'isbetween' && typeof s._amount === 'object';
    const title = approx
      ? t('Approximately {{currencyAmount}}', { currencyAmount: text })
      : between && typeof s._amount === 'object'
        ? t('{{currency1}} to {{currency2}}', {
            currency1: formatMoney(Math.abs(s._amount.num1)),
            currency2: formatMoney(Math.abs(s._amount.num2)),
          })
        : undefined;
    return (
      <span title={title} className="inline-flex items-baseline gap-2">
        {(approx || between) && (
          <span className="text-ink-faint">{approx ? '~' : '±'}</span>
        )}
        <span className={cn('privacy-blur', num > 0 && 'text-success')}>
          {num > 0 ? `+${text}` : text}
        </span>
      </span>
    );
  };
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('Schedules')}
        subtitle={t('Upcoming and recurring transactions.')}
        actions={
          <>
            <Button
              icon={<ScanSearch className="size-4" />}
              onClick={() => setDiscovering(true)}
            >
              <Trans>Find schedules</Trans>
            </Button>
            <Button
              variant="primary"
              icon={<CirclePlus className="size-4" />}
              onClick={() => setEditing('new')}
            >
              <Trans>Add new schedule</Trans>
            </Button>
          </>
        }
      />
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line px-6 py-2 text-[13px]">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t('Filter schedules…')}
          aria-label={t('Filter schedules')}
          className="h-8 w-60 rounded-lg border border-line-strong bg-canvas px-3 outline-none focus:border-primary"
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={e => setShowCompleted(e.target.checked)}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Show completed schedules</Trans>
        </label>
        <span className="ml-auto flex items-center gap-2 text-ink-muted">
          <Trans>Show upcoming for</Trans>
          <UpcomingLengthSelect
            value={upcoming ?? '7'}
            onChange={v => setUpcoming((v ?? '7') as never)}
          />
        </span>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="grid h-9 grid-cols-[1fr_auto_44px] md:grid-cols-[1.2fr_1fr_1fr_120px_110px_130px_40px_44px] items-center gap-2 border-b border-line px-6 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
          <div>
            <Trans>Name</Trans>
          </div>
          <div className="hidden md:block">
            <Trans>Payee</Trans>
          </div>
          <div className="hidden md:block">
            <Trans>Account</Trans>
          </div>
          <div className="hidden md:block">
            <Trans>Next date</Trans>
          </div>
          <div className="hidden md:block">
            <Trans>Status</Trans>
          </div>
          <div className="text-right">
            <Trans>Amount</Trans>
          </div>
          <div className="hidden md:block" />
          <div />
        </div>
        {schedules.map(s => (
          <div
            key={s.id}
            role="row"
            onClick={() => setEditing(s)}
            className="grid min-h-12 cursor-pointer py-1.5 grid-cols-[1fr_auto_44px] md:grid-cols-[1.2fr_1fr_1fr_120px_110px_130px_40px_44px] items-center gap-2 border-b border-line px-4 text-[13px] hover:bg-surface/70 md:px-6"
          >
            <div className="min-w-0">
              <div className="truncate font-semibold">
                {s.name || (
                  <span className="font-normal text-ink-faint">
                    <Trans>Unnamed</Trans>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[12px] text-ink-muted md:hidden">
                {s.next_date ? formatDate(s.next_date) : ''}{' '}
                <StatusPill status={data?.statuses.get(s.id)} />
              </div>
            </div>
            <div className="hidden truncate md:block">
              {s._payee ? names.payee(s._payee) : ''}
            </div>
            <div className="hidden truncate md:block">
              {s._account ? names.account(s._account) : ''}
            </div>
            <div className="hidden tabular-nums md:block">
              {s.next_date ? formatDate(s.next_date) : ''}
            </div>
            <div className="hidden md:block">
              <StatusPill status={data?.statuses.get(s.id)} />
            </div>
            <div className="text-right tabular-nums">{amountCell(s)}</div>
            <div className="hidden text-ink-faint md:block">
              {typeof s._date === 'object' ? (
                <Repeat aria-label={t('Repeats')} className="size-4" />
              ) : (
                <CalendarClock aria-label={t('Once')} className="size-4" />
              )}
            </div>
            <div onClick={e => e.stopPropagation()}>
              <Menu
                position="bottom-end"
                width={220}
                target={
                  <IconButton label={t('Schedule actions')} size="sm">
                    <MoreHorizontal className="size-4" />
                  </IconButton>
                }
              >
                {!s.completed && (
                  <MenuItem
                    onClick={() =>
                      actions.post.mutate({ id: s.id, today: false })
                    }
                  >
                    <Trans>Post transaction</Trans>
                  </MenuItem>
                )}
                {!s.completed && (
                  <MenuItem onClick={() => actions.post.mutate(s.id)}>
                    <Trans>Post transaction today</Trans>
                  </MenuItem>
                )}
                {!s.completed && (
                  <MenuItem onClick={() => actions.skip.mutate(s.id)}>
                    <Trans>Skip next scheduled date</Trans>
                  </MenuItem>
                )}
                <MenuItem
                  onClick={() =>
                    actions.update.mutate({
                      schedule: { id: s.id, completed: !s.completed },
                    })
                  }
                >
                  {s.completed ? t('Restart') : t('Complete')}
                </MenuItem>
                <MenuDivider />
                <MenuItem danger onClick={() => actions.remove.mutate(s.id)}>
                  <Trans>Delete</Trans>
                </MenuItem>
              </Menu>
            </div>
          </div>
        ))}
        {schedules.length === 0 && (
          <div className="grid place-items-center py-24 text-center text-ink-muted">
            <CalendarClock
              className="mb-3 size-12 text-ink-faint"
              strokeWidth={1.4}
            />
            {t(
              'No schedules yet. Add one to track bills and income before they happen.',
            )}
          </div>
        )}
      </div>
      <ScheduleEditorDialog
        schedule={editing === 'new' ? null : editing}
        opened={editing != null}
        onClose={() => setEditing(null)}
      />
      {discovering && <DiscoverDialog onClose={() => setDiscovering(false)} />}
    </div>
  );
}
