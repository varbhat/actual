import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { ExternalLink } from '#components/ui/ExternalLink';
import { useSyncedPref } from '#lib/prefs';

/** Global category learning switch (synced pref `learn-categories`). */
export function CategoryLearningDialog({
  opened,
  onClose,
}: {
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [learnCategories = 'true', setLearnCategories] =
    useSyncedPref('learn-categories');
  const enabled = String(learnCategories) === 'true';
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={t('Category learning')}
      size={560}
      footer={
        <Button
          variant={enabled ? 'secondary' : 'primary'}
          onClick={() => setLearnCategories(String(!enabled))}
        >
          {enabled
            ? t('Disable category learning')
            : t('Enable category learning')}
        </Button>
      }
    >
      <div className="space-y-3 text-[14px]">
        <p>
          <Trans>
            <strong>Category learning</strong> will automatically determine the
            best category for a transaction and create a rule that sets the
            category for the payee.
          </Trans>{' '}
          <ExternalLink
            href="https://actualbudget.org/docs/budgeting/rules/#automatic-rules"
            className="font-semibold"
          >
            <Trans>Learn more</Trans>
          </ExternalLink>
        </p>
        <p className="text-ink-muted">
          <Trans>
            Disabling category learning will not delete any existing rules but
            will prevent new rules from being created automatically on a global
            level.
          </Trans>
        </p>
        <p className="text-[13px] font-semibold">
          {enabled
            ? t('Category learning is on.')
            : t('Category learning is off.')}
        </p>
      </div>
    </Dialog>
  );
}
