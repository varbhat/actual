import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import {
  Archive,
  ArchiveRestore,
  ChartNoAxesColumn,
  Eye,
  EyeOff,
  Landmark,
  Pencil,
  RefreshCw,
  Scale,
  StickyNote,
  Unlink,
} from 'lucide-react';

import { Sheet } from './Sheet';
import { SheetItem } from './SheetItem';

/** Register ⋮ menu (YNAB A-020), with Actual's account actions. */
export function RegisterMenuSheet({
  account,
  opened,
  onClose,
  showReconciled,
  onToggleReconciled,
  showBalance,
  onToggleBalance,
  onReconcile,
  onRename,
  onNotes,
  onSync,
  onLink,
  onUnlink,
  onCloseAccount,
  onReopen,
}: {
  account?: AccountEntity;
  opened: boolean;
  onClose: () => void;
  showReconciled: boolean;
  onToggleReconciled: () => void;
  showBalance: boolean;
  onToggleBalance: () => void;
  onReconcile: () => void;
  onRename: () => void;
  onNotes: () => void;
  onSync: () => void;
  onLink: () => void;
  onUnlink: () => void;
  onCloseAccount: () => void;
  onReopen: () => void;
}) {
  const { t } = useTranslation();
  const run = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const icon = 'size-5';
  return (
    <Sheet
      opened={opened}
      onClose={onClose}
      title={account?.name ?? t('All accounts')}
    >
      <div className="pb-6">
        {account && !account.closed && (
          <SheetItem
            icon={<Scale className={icon} />}
            onClick={run(onReconcile)}
          >
            <Trans>Reconcile</Trans>
          </SheetItem>
        )}
        <SheetItem
          icon={
            showReconciled ? (
              <EyeOff className={icon} />
            ) : (
              <Eye className={icon} />
            )
          }
          onClick={run(onToggleReconciled)}
        >
          {showReconciled
            ? t('Hide reconciled transactions')
            : t('Show reconciled transactions')}
        </SheetItem>
        {account && (
          <>
            <SheetItem
              icon={<ChartNoAxesColumn className={icon} />}
              onClick={run(onToggleBalance)}
            >
              {showBalance
                ? t('Hide running balance')
                : t('Show running balance')}
            </SheetItem>
            <SheetItem
              icon={<Pencil className={icon} />}
              onClick={run(onRename)}
            >
              <Trans>Rename account</Trans>
            </SheetItem>
            <SheetItem
              icon={<StickyNote className={icon} />}
              onClick={run(onNotes)}
            >
              <Trans>Account notes</Trans>
            </SheetItem>
            {!account.closed &&
              (account.account_sync_source ? (
                <>
                  <SheetItem
                    icon={<RefreshCw className={icon} />}
                    onClick={run(onSync)}
                  >
                    <Trans>Bank sync</Trans>
                  </SheetItem>
                  <SheetItem
                    icon={<Unlink className={icon} />}
                    onClick={run(onUnlink)}
                  >
                    <Trans>Unlink account</Trans>
                  </SheetItem>
                </>
              ) : (
                <SheetItem
                  icon={<Landmark className={icon} />}
                  onClick={run(onLink)}
                >
                  <Trans>Link account</Trans>
                </SheetItem>
              ))}
            {account.closed ? (
              <SheetItem
                icon={<ArchiveRestore className={icon} />}
                onClick={run(onReopen)}
              >
                <Trans>Reopen account</Trans>
              </SheetItem>
            ) : (
              <SheetItem
                danger
                icon={<Archive className={icon} />}
                onClick={run(onCloseAccount)}
              >
                <Trans>Close account</Trans>
              </SheetItem>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}
