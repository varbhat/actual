import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { ScheduleEntity } from '@actual-app/core/types/models';
import { CalendarClock } from 'lucide-react';

import type { Lookups } from '#features/register/useLookups';
import { ScheduleEditorDialog } from '#features/schedules/ScheduleEditorDialog';
import { StatusPill } from '#features/schedules/StatusPill';
import { useAccounts } from '#lib/data';
import { formatMoney } from '#lib/format';
import { useSchedules } from '#lib/schedules';
import { useFormatDate } from '#lib/useFormatDate';

import { ScheduledMenuSheet } from './ScheduledMenuSheet';

/**
 * Upcoming / due / missed schedules as preview cards above the register
 * (desktop mobile AccountTransactions' preview transactions). Tap for
 * Post / Post today / Skip / Complete.
 */
export function ScheduledSection({
  accountId,
  lookups,
}: {
  /** One account, or null for all on-budget accounts. */
  accountId: string | null;
  lookups: Lookups;
}) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { data } = useSchedules();
  const { data: accounts = [] } = useAccounts();
  const [menu, setMenu] = useState<ScheduleEntity | null>(null);
  const [viewing, setViewing] = useState<ScheduleEntity | null>(null);
  const onBudget = new Set(accounts.filter(a => !a.offbudget).map(a => a.id));
  const rows = (data?.schedules ?? [])
    .filter(
      s =>
        !s.completed &&
        ['due', 'upcoming', 'missed'].includes(data?.statuses.get(s.id) ?? ''),
    )
    .filter(s =>
      accountId ? s._account === accountId : onBudget.has(s._account),
    )
    .sort((a, b) => (a.next_date ?? '').localeCompare(b.next_date ?? ''));
  if (!rows.length) return null;
  return (
    <section className="mx-3 mb-3">
      <h3 className="flex items-center gap-1.5 px-1 pb-1 text-[12px] font-semibold text-ink-muted">
        <CalendarClock className="size-3.5 text-primary" />
        <Trans>Scheduled</Trans>
      </h3>
      <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
        {rows.map(s => {
          const amount =
            typeof s._amount === 'number'
              ? s._amount
              : Math.round((s._amount.num1 + s._amount.num2) / 2);
          const status = data?.statuses.get(s.id);
          const payee = s._payee ? lookups.payees.get(s._payee) : null;
          const transfer = payee?.transfer_acct
            ? lookups.accounts.get(payee.transfer_acct)
            : null;
          return (
            <button
              key={s.id}
              type="button"
              aria-label={t('Scheduled transaction {{name}}', {
                name: transfer?.name ?? payee?.name ?? s.name ?? '',
              })}
              onClick={() => setMenu(s)}
              className="block w-full border-b border-line px-4 py-2.5 text-left last:border-b-0 active:bg-surface"
            >
              <span className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate font-semibold text-ink-muted italic">
                  {transfer?.name ?? payee?.name ?? s.name ?? ''}
                </span>
                <span
                  className={
                    amount > 0
                      ? 'text-success tabular-nums'
                      : 'text-ink-muted tabular-nums'
                  }
                >
                  <span className="privacy-blur">{formatMoney(amount)}</span>
                </span>
              </span>
              <span className="mt-1 flex items-center gap-2 text-[12px] text-ink-muted">
                <StatusPill status={status} />
                <span className="tabular-nums">
                  {s.next_date ? formatDate(s.next_date) : ''}
                </span>
                {!accountId && (
                  <span className="ml-auto truncate">
                    {lookups.accounts.get(s._account)?.name}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {menu && (
        <ScheduledMenuSheet
          schedule={menu}
          onClose={() => setMenu(null)}
          onView={() => setViewing(menu)}
        />
      )}
      <ScheduleEditorDialog
        schedule={viewing}
        opened={!!viewing}
        onClose={() => setViewing(null)}
      />
    </section>
  );
}
