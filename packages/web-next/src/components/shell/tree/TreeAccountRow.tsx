import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useRouterState } from '@tanstack/react-router';

import { Amount } from '#components/shell/SidebarAmount';
import { cn } from '#components/ui/cn';
import { ContextMenu } from '#components/ui/ContextMenu';
import { AccountGroupDialog } from '#features/register/AccountGroupDialog';
import { CloseAccountDialog } from '#features/register/CloseAccountDialog';
import { send } from '#lib/backend';
import type { AccountBalance } from '#lib/data';

import { AccountHoverCard } from './AccountHoverCard';
import { currentDrag, endDrag, halfOf, startDrag, useTreeDrop } from './dnd';
import { isAccountFailedSync } from './syncStatus';
import { TreeNameDialog } from './TreeNameDialog';

export type SyncDotStatus = 'synced' | 'error' | 'pending' | 'unlinked';

/** Account row with sync dot, hover card and drag-to-reorder/regroup. */
export function TreeAccountRow({
  account,
  balance,
  showSyncDot,
  syncing,
  nested = false,
}: {
  account: AccountEntity;
  balance?: AccountBalance;
  showSyncDot: boolean;
  syncing: boolean;
  /** Inside an account group: indented under the group header. */
  nested?: boolean;
}) {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: s => s.location.pathname });
  const active = pathname === `/accounts/${account.id}`;
  const drop = useTreeDrop();
  const [over, setOver] = useState<'before' | 'after' | null>(null);
  const queryClient = useQueryClient();
  // Desktop sidebar's account context menu: Rename, Close/Reopen, Set account group.
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [dialog, setDialog] = useState<'rename' | 'close' | 'group' | null>(
    null,
  );
  const status: SyncDotStatus =
    account.closed || !account.bank
      ? 'unlinked'
      : isAccountFailedSync(account)
        ? 'error'
        : syncing
          ? 'pending'
          : 'synced';
  const labels: Record<SyncDotStatus, string> = {
    synced: t('Synced'),
    error: t('Sync error'),
    pending: t('Syncing'),
    unlinked: t('Not linked'),
  };
  return (
    <>
      <AccountHoverCard account={account} balance={balance}>
        <Link
          onContextMenu={e => {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY });
          }}
          to="/accounts/$accountId"
          params={{ accountId: account.id }}
          draggable
          onDragStart={e => startDrag({ kind: 'account', id: account.id }, e)}
          onDragEnd={() => {
            endDrag();
            setOver(null);
          }}
          onDragOver={e => {
            if (
              currentDrag()?.kind !== 'account' ||
              currentDrag()?.id === account.id
            ) {
              return;
            }
            e.preventDefault();
            setOver(halfOf(e));
          }}
          onDragLeave={() => setOver(null)}
          onDrop={e => {
            e.preventDefault();
            const position = halfOf(e);
            setOver(null);
            void drop({ kind: 'account', accountId: account.id, position });
          }}
          className={cn(
            'relative flex h-8 items-center gap-2 rounded-lg pr-1.5 text-[13px] transition-colors',
            nested ? 'pl-9' : 'pl-5',
            active
              ? 'bg-shell-active text-white'
              : 'text-shell-text hover:bg-shell-hover',
            !!account.closed && 'opacity-60',
            over === 'before' &&
              'shadow-[inset_0_2px_0_var(--color-shell-text)]',
            over === 'after' &&
              'shadow-[inset_0_-2px_0_var(--color-shell-text)]',
          )}
        >
          {showSyncDot && (
            <span
              role="img"
              aria-label={labels[status]}
              title={labels[status]}
              className={cn(
                'size-[7px] shrink-0 rounded-full',
                status === 'synced' && 'bg-progress-funded',
                status === 'error' && 'bg-progress-overspent',
                status === 'pending' && 'animate-pulse bg-progress-underfunded',
                status === 'unlinked' && 'border border-shell-muted',
              )}
            />
          )}
          <span className="min-w-0 flex-1 truncate">{account.name}</span>
          <Amount value={balance?.balance ?? 0} />
        </Link>
      </AccountHoverCard>
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            { label: t('Rename'), onClick: () => setDialog('rename') },
            account.closed
              ? {
                  label: t('Reopen'),
                  onClick: async () => {
                    await send('account-reopen', { id: account.id });
                    await queryClient.invalidateQueries({
                      queryKey: ['accounts'],
                    });
                  },
                }
              : { label: t('Close'), onClick: () => setDialog('close') },
            {
              label: t('Set account group'),
              onClick: () => setDialog('group'),
            },
          ]}
        />
      )}
      {dialog === 'rename' && (
        <TreeNameDialog
          title={t('Rename account')}
          label={t('Account name')}
          initial={account.name}
          onClose={() => setDialog(null)}
          onSave={async name => {
            await send('account-update', { id: account.id, name } as never);
            await queryClient.invalidateQueries({ queryKey: ['accounts'] });
          }}
        />
      )}
      {dialog === 'close' && (
        <CloseAccountDialog
          account={account}
          balance={balance?.balance ?? 0}
          opened
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'group' && (
        <AccountGroupDialog account={account} onClose={() => setDialog(null)} />
      )}
    </>
  );
}
