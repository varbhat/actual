import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { toast } from '#components/ui/Toast';
import { listen, send } from '#lib/backend';

/**
 * Shown when loot-core could not auto-post due schedules because the device
 * is offline or sync failed (`schedules-offline`); lets the user post them
 * from this device anyway (desktop's PostsOfflineNotification).
 */
export function PostsOfflineDialog() {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [posting, setPosting] = useState(false);
  useEffect(() => listen('schedules-offline', () => setOpened(true)), []);
  const post = async () => {
    setPosting(true);
    try {
      await send('schedule/force-run-service');
      setOpened(false);
    } catch (e) {
      toast(String((e as Error).message ?? e), { tone: 'error' });
    } finally {
      setPosting(false);
    }
  };
  return (
    <Dialog
      opened={opened}
      onClose={() => setOpened(false)}
      title={t('Post transactions?')}
      footer={
        <>
          <Button onClick={() => setOpened(false)}>
            <Trans>Decide later</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={posting}
            onClick={() => void post()}
          >
            <Trans>Post transactions</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px]">
        <p>
          <Trans>
            There are payees that have schedules that are due today. Usually we
            automatically post transactions for these, but you are offline or
            syncing failed. In order to avoid duplicate transactions, we let you
            choose whether or not to create transactions for these schedules.
          </Trans>
        </p>
        <p className="text-ink-muted">
          <Trans>
            Be aware that other devices may have already created these
            transactions. If you have multiple devices, make sure you only do
            this on one device or you will have duplicate transactions.
          </Trans>
        </p>
        <p className="text-ink-muted">
          <Trans>
            You can always manually post a transaction later for a due schedule
            by selecting the schedule and clicking "Post transaction today" in
            the action menu.
          </Trans>
        </p>
      </div>
    </Dialog>
  );
}
