import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { formatDistanceToNow } from 'date-fns';
import { Landmark, Lock } from 'lucide-react';

import { BankSyncErrorBadge } from './BankSyncErrorBadge';

export function AccountHeader({
  title,
  account,
  actions,
  onTitleClick,
}: {
  title: string;
  account?: AccountEntity;
  actions?: ReactNode;
  onTitleClick?: () => void;
}) {
  const { t } = useTranslation();
  const reconciled = account?.last_reconciled
    ? new Date(Number(account.last_reconciled))
    : null;
  return (
    <header className="flex min-h-[68px] shrink-0 items-center gap-4 px-6 pt-3 pb-2">
      <div className="min-w-0">
        <h1 className="truncate text-[22px] leading-tight font-bold">
          {onTitleClick ? (
            <button
              type="button"
              onClick={onTitleClick}
              className="hover:underline"
            >
              {title}
            </button>
          ) : (
            title
          )}
        </h1>
        {account && (
          <div className="mt-0.5 flex items-center gap-3 text-[12px] text-ink-muted">
            <span className="flex items-center gap-1">
              <Landmark className="size-3.5" />{' '}
              {account.offbudget ? t('Off budget') : t('On budget')}
              {account.closed ? ` · ${t('Closed')}` : ''}
              {account.bankName ? ` · ${account.bankName}` : ''}
            </span>
            <span className="flex items-center gap-1">
              <Lock className="size-3.5" />
              {reconciled
                ? t('Reconciled {{when}}', {
                    when: formatDistanceToNow(reconciled, { addSuffix: true }),
                  })
                : t('Not yet reconciled')}
            </span>
          </div>
        )}
        {account && (
          <div className="mt-1 empty:hidden">
            <BankSyncErrorBadge account={account} />
          </div>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </header>
  );
}
