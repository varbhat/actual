import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
// Desktop's `schedule-link` modal: choose the schedule the selected
// transactions belong to.
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { StatusPill } from '#features/schedules/StatusPill';
import { formatMoney } from '#lib/format';
import { useSchedules } from '#lib/schedules';
import { useFormatDate } from '#lib/useFormatDate';

import type { Lookups } from './useLookups';

export function ScheduleLinkDialog({
  count,
  initialFilter,
  lookups,
  onClose,
  onLink,
  onCreateNew,
}: {
  count: number;
  initialFilter: string;
  lookups: Lookups;
  onClose: () => void;
  onLink: (scheduleId: string) => void;
  /** Desktop's "Create new": a new schedule from the selection, linked to it. */
  onCreateNew?: () => void;
}) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { data } = useSchedules();
  const [filter, setFilter] = useState(initialFilter);
  const needle = filter.trim().toLowerCase();
  const rows = (data?.schedules ?? [])
    .filter(s => !s.completed)
    .map(s => ({
      schedule: s,
      payee: s._payee ? (lookups.payees.get(s._payee)?.name ?? '') : '',
      account: lookups.accounts.get(s._account)?.name ?? '',
    }))
    .filter(
      r =>
        !needle ||
        [r.schedule.name ?? '', r.payee, r.account].some(x =>
          x.toLowerCase().includes(needle),
        ),
    );
  return (
    <Dialog opened onClose={onClose} title={t('Link schedule')} size={640}>
      <div className="space-y-3">
        <p className="text-[13px] text-ink-muted">
          {t('Choose the schedule these {{count}} transactions belong to:', {
            count,
          })}
        </p>
        <TextInput
          autoFocus
          aria-label={t('Filter schedules')}
          placeholder={t('Filter schedules…')}
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <ul className="max-h-[50vh] divide-y divide-line overflow-auto rounded-lg border border-line">
          {rows.length === 0 && (
            <li className="px-3 py-6 text-center text-[13px] text-ink-muted">
              <Trans>No schedules found</Trans>
            </li>
          )}
          {rows.map(({ schedule: s, payee, account }) => {
            const amount =
              typeof s._amount === 'number'
                ? s._amount
                : Math.round((s._amount.num1 + s._amount.num2) / 2);
            const status = data?.statuses.get(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onLink(s.id)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-[13px] hover:bg-primary-soft"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {s.name || payee || t('Unnamed schedule')}
                    </span>
                    <span className="block truncate text-[12px] text-ink-muted">
                      {[s.name ? payee : '', account]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <span className="w-24 shrink-0 text-ink-muted tabular-nums">
                    {s.next_date ? formatDate(s.next_date) : ''}
                  </span>
                  {status && <StatusPill status={status} />}
                  <span className="w-24 shrink-0 text-right tabular-nums">
                    <span className="privacy-blur">{formatMoney(amount)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {onCreateNew && (
          <div className="flex justify-end">
            <Button onClick={onCreateNew}>
              <Trans>Create new schedule</Trans>
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  );
}
