import { useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { Link } from '@tanstack/react-router';
import { Archive, ChevronRight, PiggyBank, Wallet } from 'lucide-react';

import { isAccountFailedSync } from '#components/shell/tree/syncStatus';
import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

/** YNAB app account card: type icon, name, sync dot for linked accounts, balance. */
export function AccountCard({
  account,
  balance,
}: {
  account: AccountEntity;
  balance: number;
}) {
  const { t } = useTranslation();
  const Icon = account.closed
    ? Archive
    : account.offbudget
      ? PiggyBank
      : Wallet;
  const linked = !account.closed && !!account.bank;
  const failed = linked && isAccountFailedSync(account);
  return (
    <Link
      to="/accounts/$accountId"
      params={{ accountId: account.id }}
      className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 active:bg-surface"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span
          className={cn(
            'truncate text-[15px]',
            !!account.closed && 'text-ink-muted',
          )}
        >
          {account.name}
        </span>
        {linked && (
          <span
            role="img"
            aria-label={failed ? t('Sync error') : t('Synced')}
            title={failed ? t('Sync error') : t('Synced')}
            className={cn(
              'size-[7px] shrink-0 rounded-full',
              failed ? 'bg-progress-overspent' : 'bg-progress-funded',
            )}
          />
        )}
      </span>
      <span
        className={cn(
          'font-semibold tabular-nums',
          balance < 0 ? 'text-danger' : 'text-success',
        )}
      >
        <span className="privacy-blur">{formatMoney(balance)}</span>
      </span>
      <ChevronRight className="size-4 text-ink-faint" />
    </Link>
  );
}
