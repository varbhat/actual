import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// "This rule applies to these transactions": matches for the current
// conditions, with Apply actions on the selected ones (rule-apply-actions).
import type {
  RuleActionEntity,
  RuleConditionEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { toast } from '#components/ui/Toast';
import { q, runQuery, send } from '#lib/backend';
import { formatMoney } from '#lib/format';
import { useFormatDate } from '#lib/useFormatDate';

import { useNameLookups } from './useNameLookups';

export function RulePreview({
  conditions,
  conditionsOp,
  actions,
}: {
  conditions: RuleConditionEntity[];
  conditionsOp: 'and' | 'or';
  actions: RuleActionEntity[];
}) {
  const { t } = useTranslation();
  const names = useNameLookups();
  const formatDate = useFormatDate();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const complete = conditions.filter(c => c.value != null && c.value !== '');
  const { data: txs = [], isFetching } = useQuery({
    queryKey: ['transactions', 'rule-preview', complete, conditionsOp],
    enabled: complete.length > 0,
    queryFn: async () => {
      const { filters } = (await send('make-filters-from-conditions', {
        conditions: complete,
      })) as { filters: unknown[] };
      if (!filters.length) return [];
      return runQuery<TransactionEntity[]>(
        q('transactions')
          .filter({ [conditionsOp === 'or' ? '$or' : '$and']: filters })
          .select('*')
          .limit(50),
      );
    },
  });
  const apply = async (list: TransactionEntity[]) => {
    const res = (await send('rule-apply-actions', {
      transactions: list,
      actions,
    })) as { errors?: string[] } | null;
    await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    if (res?.errors?.length) {
      toast(res.errors.join('\n'), { tone: 'error' });
    } else {
      toast(t('Applied to {{count}} transactions', { count: list.length }), {
        tone: 'success',
      });
    }
    setSelected(new Set());
  };
  if (!complete.length) return null;
  return (
    <section className="space-y-2 rounded-xl bg-surface p-4">
      <div className="flex items-center gap-2">
        <span className="font-semibold">
          <Trans>This rule applies to these transactions:</Trans>
        </span>
        <span className="ml-auto flex gap-2">
          <Button
            size="xs"
            disabled={!selected.size}
            onClick={() => void apply(txs.filter(x => selected.has(x.id)))}
          >
            <Trans>Apply actions</Trans>
          </Button>
          <Button
            size="xs"
            disabled={!txs.length}
            onClick={() => void apply(txs)}
          >
            <Trans>Apply to all</Trans>
          </Button>
        </span>
      </div>
      {isFetching && (
        <p className="text-ink-muted">
          <Trans>Loading…</Trans>
        </p>
      )}
      {!isFetching && !txs.length && (
        <p className="text-ink-muted">
          <Trans>No transactions match.</Trans>
        </p>
      )}
      <ul className="max-h-48 divide-y divide-line overflow-y-auto rounded-lg border border-line bg-canvas">
        {txs.map(tx => (
          <li key={tx.id}>
            <label className="grid grid-cols-[24px_96px_1fr_1fr_100px] items-center gap-2 px-2 py-1">
              <input
                type="checkbox"
                checked={selected.has(tx.id)}
                onChange={() =>
                  setSelected(prev => {
                    const n = new Set(prev);
                    if (n.has(tx.id)) n.delete(tx.id);
                    else n.add(tx.id);
                    return n;
                  })
                }
                className="size-3.5 accent-[var(--color-primary)]"
              />
              <span className="tabular-nums">{formatDate(tx.date)}</span>
              <span className="truncate">
                {tx.payee ? names.payee(tx.payee) : ''}
              </span>
              <span className="truncate text-ink-muted">
                {tx.category ? names.category(tx.category) : ''}
              </span>
              <span className="text-right tabular-nums">
                <span className="privacy-blur">{formatMoney(tx.amount)}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
