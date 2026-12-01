import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { ExternalLink } from '#components/ui/ExternalLink';
import { send } from '#lib/backend';

/** The budget was migrated by a newer Actual than this one. */
export function OutOfSyncMigrationsDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const close = async () => {
    // Nothing should stay open half-loaded; outside a budget this is a no-op.
    const prefs = await send('load-prefs');
    onClose();
    if (prefs?.id) {
      await send('close-budget');
      window.location.assign('/budgets');
    }
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Please update Actual!')}
      size={540}
      footer={
        <Button variant="primary" onClick={() => void close()}>
          <Trans>Close budget</Trans>
        </Button>
      }
    >
      <div className="space-y-3 text-[15px] leading-relaxed">
        <p>
          <Trans>
            It looks like you&apos;re using an outdated version of the Actual
            client. Your budget data has been updated by another client, but
            this client is still on the old version. For the best experience,
            please update Actual to the latest version.
          </Trans>
        </p>
        <p>
          <Trans>
            If you can&apos;t update Actual at this time you can find the latest
            release at{' '}
            <ExternalLink href="https://app.actualbudget.org">
              app.actualbudget.org
            </ExternalLink>
            . You can use it until your client is updated.
          </Trans>
        </p>
      </div>
    </Dialog>
  );
}
