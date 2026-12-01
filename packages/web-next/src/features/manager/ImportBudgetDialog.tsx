import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Dialog } from '#components/ui/Dialog';
import { FileDrop } from '#components/ui/FileDrop';
import { send } from '#lib/backend';
import { withLoading } from '#lib/loading';

type Kind = 'ynab4' | 'ynab5' | 'actual';

const EXTENSIONS: Record<Kind, string[]> = {
  ynab5: ['json'],
  ynab4: ['zip'],
  actual: ['zip', 'blob'],
};

/** Import a budget from YNAB4, nYNAB (JSON) or an Actual export. */
export function ImportBudgetDialog({
  opened,
  onClose,
  onImported,
}: {
  opened: boolean;
  onClose: () => void;
  onImported: () => void;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (type: Kind, filepath: string) => {
    setBusy(true);
    setError(null);
    const res = (await withLoading(t('Importing budget...'), () =>
      send('import-budget', { filepath, type }),
    )) as { error?: string };
    setBusy(false);
    if (res?.error) {
      setError(
        res.error === 'not-ynab4'
          ? t('This file is not a YNAB 4 budget.')
          : res.error === 'not-ynab5'
            ? t('This file is not a YNAB export.')
            : t('Import failed: {{error}}', { error: res.error }),
      );
    } else {
      onImported();
    }
  };
  const options: Array<[Kind, string, string]> = [
    [
      'ynab5',
      t('nYNAB'),
      t('Import a budget exported from the current version of YNAB (JSON).'),
    ],
    ['ynab4', t('YNAB4'), t('Import a zipped YNAB 4 budget folder.')],
    [
      'actual',
      t('Actual'),
      t('Import a file exported from Actual (Settings → Export data).'),
    ],
  ];
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={t('Import from…')}
      size={480}
    >
      <div className="space-y-2">
        {options.map(([type, name, text]) => (
          <FileDrop
            key={type}
            extensions={EXTENSIONS[type]}
            disabled={busy}
            onFile={path => void run(type, path)}
            title={name}
            description={text}
            className="py-4"
          />
        ))}
        {busy && (
          <p className="text-[13px] text-ink-muted">
            <Trans>Importing…</Trans>
          </p>
        )}
        {error && <p className="text-[13px] text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}
