import { Trans, useTranslation } from 'react-i18next';

import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Inbox } from 'lucide-react';

import { q, runQuery } from '#lib/backend';
import { formatMoney } from '#lib/format';
import { accountFilter } from '#lib/transactions';

/** Desktop mobile budget's "You have N uncategorized transactions" banner. */
export function UncategorizedBanner() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['transactions', 'categories', 'uncategorized-summary'],
    queryFn: async () => {
      const base = q('transactions')
        .options({ splits: 'inline' })
        .filter(accountFilter('uncategorized') ?? {});
      const [count, total] = await Promise.all([
        runQuery<number>(base.calculate({ $count: '$id' })),
        runQuery<number>(base.calculate({ $sum: '$amount' })),
      ]);
      return { count: count ?? 0, total: total ?? 0 };
    },
  });
  if (!data?.count) return null;
  return (
    <div className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-underfunded-bg px-4 py-3 text-underfunded-ink shadow-sm">
      <Inbox className="size-5 shrink-0" />
      <span className="min-w-0 flex-1 text-[14px] font-semibold">
        {data.count === 1
          ? t('1 uncategorized transaction')
          : t('{{count}} uncategorized transactions', { count: data.count })}
        <span className="block text-[12px] font-normal tabular-nums">
          <span className="privacy-blur">{formatMoney(data.total)}</span>
        </span>
      </span>
      <button
        type="button"
        onClick={() =>
          void navigate({
            to: '/accounts/$accountId',
            params: { accountId: 'uncategorized' },
          })
        }
        className="rounded-xl bg-canvas px-4 py-1.5 text-[14px] font-semibold text-primary"
      >
        <Trans>Categorize</Trans>
      </button>
    </div>
  );
}
