import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// "Find schedules": recurring transactions loot-core detected (schedule/discover).
import type { DiscoverScheduleEntity } from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { useNameLookups } from '#features/rules/useNameLookups';
import { q, runQuery, send } from '#lib/backend';
import { formatMoney } from '#lib/format';

export function DiscoverDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const names = useNameLookups();
  const queryClient = useQueryClient();
  const { data: found = [], isPending } = useQuery({
    queryKey: ['schedules', 'discover'],
    queryFn: async () =>
      ((await send('schedule/discover')) ?? []) as DiscoverScheduleEntity[],
  });
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const create = async () => {
    setBusy(true);
    for (const s of found.filter(x => chosen.has(x.id))) {
      const id = (await send('schedule/create', {
        conditions: s._conditions,
        schedule: {},
      })) as string;
      const { filters } = (await send('make-filters-from-conditions', {
        conditions: s._conditions,
      })) as { filters: unknown[] };
      if (filters.length) {
        const txs = await runQuery<Array<{ id: string }>>(
          q('transactions').filter({ $and: filters }).select('id'),
        );
        await send('transactions-batch-update', {
          updated: txs.map(x => ({ id: x.id, schedule: id })),
        } as never);
      }
    }
    setBusy(false);
    await queryClient.invalidateQueries();
    onClose();
  };
  const amount = (a: DiscoverScheduleEntity['amount']) =>
    typeof a === 'number'
      ? formatMoney(a)
      : `${formatMoney(a.num1)} – ${formatMoney(a.num2)}`;
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Found schedules')}
      size={720}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={!chosen.size || busy}
            onClick={() => void create()}
          >
            {t('Create {{count}} schedules', { count: chosen.size })}
          </Button>
        </>
      }
    >
      <p className="mb-3 text-[14px] text-ink-muted">
        <Trans>
          These transactions look like they repeat. Select the ones to turn into
          schedules; matching transactions are linked automatically.
        </Trans>
      </p>
      {isPending && (
        <p className="text-ink-muted">
          <Trans>Looking for recurring transactions…</Trans>
        </p>
      )}
      {!isPending && found.length === 0 && (
        <p className="text-ink-muted">
          <Trans>No recurring transactions found.</Trans>
        </p>
      )}
      <ul className="divide-y divide-line rounded-xl border border-line text-[13px]">
        {found.map(s => (
          <li key={s.id}>
            <label className="grid grid-cols-[28px_1fr_1fr_120px_120px] items-center gap-2 px-3 py-2">
              <input
                type="checkbox"
                checked={chosen.has(s.id)}
                onChange={() =>
                  setChosen(prev => {
                    const n = new Set(prev);
                    if (n.has(s.id)) n.delete(s.id);
                    else n.add(s.id);
                    return n;
                  })
                }
                className="size-3.5 accent-[var(--color-primary)]"
              />
              <span className="truncate font-semibold">
                {names.payee(s.payee)}
              </span>
              <span className="truncate">{names.account(s.account)}</span>
              <span>{s.date.frequency}</span>
              <span className="text-right tabular-nums">
                {amount(s.amount)}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
