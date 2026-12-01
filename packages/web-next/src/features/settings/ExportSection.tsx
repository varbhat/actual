import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { send } from '#lib/backend';

import { Section } from './Section';
import { useMetadataPrefs } from './useMetadataPrefs';

export function ExportSection() {
  const { t } = useTranslation();
  const prefs = useMetadataPrefs();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const doExport = async () => {
    setBusy(true);
    setError(null);
    const res = (await send('export-budget')) as {
      data?: Buffer;
      error?: string;
    };
    setBusy(false);
    if (res.error || !res.data) {
      setError(res.error ?? t('Export failed'));
      return;
    }
    const date = new Date().toISOString().slice(0, 10);
    await globalThis.Actual.saveFile(
      res.data,
      `${date}-${(prefs.budgetName ?? 'budget').replace(/[^\w-]+/g, '-')}.zip`,
      t('Export budget'),
    );
  };
  return (
    <Section
      id="export"
      title={t('Export data')}
      description={
        <>
          {t(
            'Download a zip of your budget file. You can import it into Actual again later or on another device.',
          )}
          {error && <span className="mt-1 block text-danger">{error}</span>}
        </>
      }
      action={
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void doExport()}
        >
          <Trans>Export data</Trans>
        </Button>
      }
    />
  );
}
