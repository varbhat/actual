import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Desktop's AccountSyncCheck: a "connection problems" badge on a bank-synced
// account whose last sync failed, with the error and Unlink / Reauthorize.
import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { TriangleAlert } from 'lucide-react';

import { isAccountFailedSync } from '#components/shell/tree/syncStatus';
import { Button } from '#components/ui/Button';
import { Popover } from '#components/ui/Popover';
import { send } from '#lib/backend';

/** Same mapping as desktop-client's accounts/syncStatus getFailedSyncError. */
function failedSyncError(account: AccountEntity) {
  switch (account.bank_sync_status) {
    case 'reauth-required':
      return account.account_sync_source === 'simpleFin'
        ? 'INVALID_ACCESS_TOKEN'
        : 'ITEM_LOGIN_REQUIRED';
    case 'attention-required':
      return 'ACCOUNT_NEEDS_ATTENTION';
    case 'rate-limit-exceeded':
      return 'RATE_LIMIT_EXCEEDED';
    case 'timed-out':
      return 'TIMED_OUT';
    case 'server-down':
      return 'SERVER_DOWN';
    case 'account-missing':
      return 'ACCOUNT_MISSING';
    case 'not-configured':
      return account.account_sync_source === 'goCardless'
        ? 'GOCARDLESS_NOT_CONFIGURED'
        : 'NOT_CONFIGURED';
    default:
      return 'SYNC_ERROR';
  }
}

export function BankSyncErrorBadge({ account }: { account: AccountEntity }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [opened, setOpened] = useState(false);
  if (account.closed || !isAccountFailedSync(account)) return null;
  const code = failedSyncError(account);
  const messages: Record<string, string> = {
    ITEM_LOGIN_REQUIRED: t(
      'Your password or something else has changed with your bank and you need to login again.',
    ),
    INVALID_ACCESS_TOKEN: t(
      'Your SimpleFIN Access Token is no longer valid. Please reset and generate a new token.',
    ),
    ACCOUNT_NEEDS_ATTENTION: t(
      'The account needs your attention at your bank sync provider.',
    ),
    RATE_LIMIT_EXCEEDED: t(
      'Rate limit exceeded for this item. Please try again later.',
    ),
    TIMED_OUT: t('The request timed out. Please try again later.'),
    SERVER_DOWN: t(
      'SimpleFIN could not be reached or is down for maintenance. Please try again later.',
    ),
    ACCOUNT_MISSING: t(
      'This account was not found at your bank sync provider. Try unlinking and relinking the account.',
    ),
    GOCARDLESS_NOT_CONFIGURED: t(
      'Your GoCardless credentials are missing. Please re-enter them to restore bank sync.',
    ),
  };
  const needsAuth =
    code === 'ITEM_LOGIN_REQUIRED' || code === 'INVALID_ACCESS_TOKEN';
  const toBankSync = () => {
    setOpened(false);
    void navigate({ to: '/bank-sync' });
  };
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      width={360}
      target={
        <button
          type="button"
          onClick={() => setOpened(o => !o)}
          className="flex items-center gap-1.5 rounded-lg bg-danger-soft px-2 py-1 text-[12px] font-semibold text-danger hover:bg-danger-soft-hover"
        >
          <TriangleAlert className="size-3.5" />
          <Trans>
            This account is experiencing connection problems. Let's fix it.
          </Trans>
        </button>
      }
    >
      <div className="space-y-3 text-[13px]">
        <p>
          <Trans>The server returned the following error:</Trans>
        </p>
        <p className="text-danger">
          {messages[code] ??
            t(
              'An internal error occurred. Try to log in again, or get in touch for support.',
            )}
        </p>
        <div className="flex justify-end gap-2">
          {needsAuth ? (
            <>
              <Button
                onClick={async () => {
                  setOpened(false);
                  await send('account-unlink', { id: account.id });
                  await queryClient.invalidateQueries();
                }}
              >
                <Trans>Unlink</Trans>
              </Button>
              <Button variant="primary" onClick={toBankSync}>
                <Trans>Reauthorize</Trans>
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={toBankSync}>
              <Trans>Open bank sync</Trans>
            </Button>
          )}
        </div>
      </div>
    </Popover>
  );
}
