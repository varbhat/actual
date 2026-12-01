import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type {
  RuleConditionEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Segmented } from '#components/ui/Segmented';
import { useNameLookups } from '#features/rules/useNameLookups';
import { q, runQuery, send } from '#lib/backend';
import { formatMoney } from '#lib/format';
import { useFormatDate } from '#lib/useFormatDate';

type Mode = 'linked' | 'matched';

/**
 * Transactions for a schedule (desktop's linked / "Find matching
 * transactions" tabs). Existing schedules link or unlink right away; for a
 * new schedule the selection is linked by the editor after saving.
 */
export function ScheduleTransactions({
  scheduleId,
  conditions,
  selected,
  onSelectedChange,
}: {
  scheduleId: string | null;
  conditions: RuleConditionEntity[];
  selected: Set<string>;
  onSelectedChange: (ids: Set<string>) => void;
}) {
  const { t } = useTranslation();
  const names = useNameLookups();
  const formatDate = useFormatDate();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<Mode>(scheduleId ? 'linked' : 'matched');
  const complete = conditions.filter(c => c.value != null && c.value !== '');
  const { data: txs = [] } = useQuery({
    queryKey: ['transactions', 'schedule-txs', mode, scheduleId, complete],
    enabled: mode === 'linked' ? !!scheduleId : complete.length > 0,
    queryFn: async () => {
      if (mode === 'linked') {
        return runQuery<TransactionEntity[]>(
          q('transactions')
            .filter({ schedule: scheduleId })
            .select('*')
            .options({ splits: 'all' })
            .limit(100),
        );
      }
      const { filters } = (await send('make-filters-from-conditions', {
        conditions: complete,
      })) as { filters: unknown[] };
      if (!filters.length) return [];
      return runQuery<TransactionEntity[]>(
        q('transactions')
          .filter({ $and: filters })
          .select('*')
          .options({ splits: 'all' })
          .limit(100),
      );
    },
  });
  const setLink = async (ids: string[], schedule: string | null) => {
    await send('transactions-batch-update', {
      updated: ids.map(id => ({ id, schedule })),
    } as never);
    onSelectedChange(new Set());
    await queryClient.invalidateQueries({ queryKey: ['transactions'] });
  };
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedChange(next);
  };
  const switchMode = (m: Mode) => {
    setMode(m);
    onSelectedChange(new Set());
  };
  return (
    <section className="space-y-2 text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={t('Transactions')}
          value={mode}
          onChange={switchMode}
          options={[
            ...(scheduleId
              ? [{ value: 'linked' as const, label: t('Linked transactions') }]
              : []),
            {
              value: 'matched' as const,
              label: t('Find matching transactions'),
            },
          ]}
        />
        {scheduleId && selected.size > 0 && (
          <Button
            size="xs"
            className="ml-auto"
            onClick={() =>
              void setLink([...selected], mode === 'linked' ? null : scheduleId)
            }
          >
            {mode === 'linked'
              ? t('Unlink {{count}} transactions', { count: selected.size })
              : t('Link {{count}} transactions', { count: selected.size })}
          </Button>
        )}
      </div>
      {!scheduleId && (
        <p className="text-[12px] text-ink-muted">
          <Trans>
            Selected transactions will be linked to the schedule when it is
            added.
          </Trans>
        </p>
      )}
      {txs.length === 0 ? (
        <p className="text-ink-muted">
          {mode === 'linked'
            ? t('No transactions are linked to this schedule yet.')
            : t('No transactions match this schedule.')}
        </p>
      ) : (
        <ul className="max-h-48 divide-y divide-line overflow-y-auto rounded-lg border border-line">
          {txs.map(tx => (
            <li key={tx.id}>
              <label className="flex cursor-pointer items-center gap-2 px-2 py-1 hover:bg-surface">
                <input
                  type="checkbox"
                  checked={selected.has(tx.id)}
                  onChange={() => toggle(tx.id)}
                  className="size-3.5 accent-[var(--color-primary)]"
                />
                <span className="w-24 tabular-nums">{formatDate(tx.date)}</span>
                <span className="min-w-0 flex-1 truncate">
                  {tx.payee ? names.payee(tx.payee) : ''}
                </span>
                {mode === 'matched' &&
                  tx.schedule &&
                  tx.schedule !== scheduleId && (
                    <span className="text-[11px] text-ink-muted">
                      <Trans>Linked elsewhere</Trans>
                    </span>
                  )}
                <span className="tabular-nums">
                  <span className="privacy-blur">{formatMoney(tx.amount)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
