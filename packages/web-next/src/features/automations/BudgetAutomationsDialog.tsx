import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Loader2 } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';

import { AutomationsEditorDialog } from './AutomationsEditorDialog';
import { UnmigrateDialog } from './UnmigrateDialog';
import { useAutomationData } from './useAutomationData';
import type { UnmigrateArgs } from './useAutomationsEditor';

/** Entry point: loads the category's automations, then shows the editor. */
export function BudgetAutomationsDialog({
  categoryId,
  month,
  onClose,
}: {
  categoryId: string;
  month: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const data = useAutomationData(categoryId);
  const [unmigrate, setUnmigrate] = useState<UnmigrateArgs | null>(null);
  if (unmigrate) {
    return (
      <UnmigrateDialog
        categoryId={categoryId}
        templates={unmigrate.templates}
        cleanup={unmigrate.cleanup}
        onClose={onClose}
      />
    );
  }
  if (data.loading || !data.category) {
    return (
      <Dialog opened onClose={onClose} title={t('Budget automation')}>
        <div className="grid h-40 place-items-center">
          <Loader2
            aria-label={t('Loading…')}
            className="size-5 animate-spin text-ink-muted"
          />
        </div>
      </Dialog>
    );
  }
  if (data.unsupported) {
    return (
      <Dialog
        opened
        onClose={onClose}
        title={t("This category isn't supported in the UI yet")}
        footer={
          <Button onClick={onClose}>
            <Trans>Close</Trans>
          </Button>
        }
      >
        <p className="text-[13px] text-ink-muted">
          <Trans>
            One or more <code>#template</code> lines in this category's notes
            couldn't be parsed. Fix them as text first, then re-open this modal
            to migrate.
          </Trans>
        </p>
      </Dialog>
    );
  }
  return (
    <AutomationsEditorDialog
      categoryId={categoryId}
      categoryName={data.category.name}
      needsMigration={data.needsMigration}
      initialEntries={data.initialEntries}
      initialCleanup={data.initialCleanup}
      schedules={data.schedules}
      categories={data.categories}
      month={month}
      onClose={onClose}
      onUnmigrate={setUnmigrate}
    />
  );
}
