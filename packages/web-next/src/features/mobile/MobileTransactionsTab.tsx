import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { ChevronRight, CircleCheck, X } from 'lucide-react';

import { useRegister } from '#lib/transactions';

import { MobileHeader } from './MobileHeader';
import { MobileTransactionList } from './MobileTransactionList';
import { PullToRefresh } from './PullToRefresh';

const UNCLEARED = [{ cleared: false }];

/** YNAB app "Spending" tab (Actual: all transactions), with "Show N uncleared transactions". */
export function MobileTransactionsTab() {
  const { t } = useTranslation();
  const [uncleared, setUncleared] = useState(false);
  const { data: count } = useRegister({
    scope: 'all',
    search: '',
    showReconciled: true,
    filters: UNCLEARED,
    limit: 1,
  });
  const n = count?.totalCount ?? 0;
  return (
    <div className="flex h-full flex-col">
      <MobileHeader title={t('Transactions')} />
      <PullToRefresh>
        {uncleared ? (
          <div className="px-3 pt-3">
            <button
              type="button"
              onClick={() => setUncleared(false)}
              aria-label={t('Remove uncleared filter')}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-[13px] font-semibold text-primary"
            >
              <CircleCheck className="size-4" />
              <Trans>Uncleared</Trans>
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          n > 0 && (
            <button
              type="button"
              onClick={() => setUncleared(true)}
              className="mx-3 mt-3 flex w-[calc(100%-24px)] items-center gap-2 rounded-2xl bg-surface-2 px-4 py-3 text-left text-[14px]"
            >
              <span className="flex-1">
                {t('Show {{count}} uncleared transactions', { count: n })}
              </span>
              <ChevronRight className="size-4 text-ink-faint" />
            </button>
          )
        )}
        <MobileTransactionList
          scope="all"
          showAccount
          scheduled={uncleared ? undefined : null}
          filters={uncleared ? UNCLEARED : undefined}
        />
      </PullToRefresh>
    </div>
  );
}
