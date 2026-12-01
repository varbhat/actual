import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Per-account bank sync options (Actual's synced-account-edit).
import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { selectClass } from '#features/settings/fieldClass';
import { send } from '#lib/backend';
import { useSyncedPrefs } from '#lib/prefs';

const PAYEE_FIELDS = [
  'payeeName',
  'creditorName',
  'debtorName',
  'remittanceInformationUnstructured',
  'additionalInformation',
];
const NOTES_FIELDS = [
  'notes',
  'remittanceInformationUnstructured',
  'remittanceInformationStructured',
  'additionalInformation',
  'payeeName',
];

type Mapping = Record<'payment' | 'deposit', { payee: string; notes: string }>;

export function EditSyncAccountDialog({
  account,
  onClose,
}: {
  account: AccountEntity | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const prefs = useSyncedPrefs() as Record<string, string | undefined>;
  const id = account?.id ?? '';
  const flag = (k: string, d: boolean) =>
    prefs[`${k}${id}`] == null ? d : prefs[`${k}${id}`] === 'true';
  const [opts, setOpts] = useState<Record<string, boolean>>({});
  const [mapping, setMapping] = useState<Mapping>({
    payment: { payee: 'payeeName', notes: 'notes' },
    deposit: { payee: 'payeeName', notes: 'notes' },
  });
  useEffect(() => {
    if (!account) return;
    setOpts({
      'sync-import-pending-': flag('sync-import-pending-', true),
      'sync-import-notes-': flag('sync-import-notes-', true),
      'sync-reimport-deleted-': flag('sync-reimport-deleted-', true),
      'sync-update-dates-': flag('sync-update-dates-', false),
      'sync-import-transactions-': flag('sync-import-transactions-', true),
    });
    try {
      const m = prefs[`custom-sync-mappings-${id}`];
      if (m) setMapping(JSON.parse(m) as Mapping);
    } catch {
      /* keep defaults */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account]);
  if (!account) return null;
  const save = async () => {
    for (const [k, v] of Object.entries(opts)) {
      await send('preferences/save', {
        id: `${k}${id}` as never,
        value: String(v),
      });
    }
    await send('preferences/save', {
      id: `custom-sync-mappings-${id}` as never,
      value: JSON.stringify(mapping),
    });
    await queryClient.invalidateQueries({ queryKey: ['preferences'] });
    onClose();
  };
  const labels: Record<string, string> = {
    'sync-import-pending-': t('Import pending transactions'),
    'sync-import-notes-': t('Import transaction notes'),
    'sync-reimport-deleted-': t('Reimport deleted transactions'),
    'sync-update-dates-': t('Update dates of existing transactions'),
    'sync-import-transactions-': t(
      'Import transactions (turn off for investment accounts to sync the balance only)',
    ),
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('{{name}} bank sync settings', { name: account.name })}
      size={600}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button variant="primary" onClick={() => void save()}>
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-5 text-[14px]">
        <section>
          <h3 className="mb-2 font-bold">
            <Trans>Field mapping</Trans>
          </h3>
          <div className="grid grid-cols-[100px_1fr_1fr] items-center gap-2">
            <span />
            <span className="text-[12px] font-semibold text-ink-muted uppercase">
              <Trans>Payee</Trans>
            </span>
            <span className="text-[12px] font-semibold text-ink-muted uppercase">
              <Trans>Notes</Trans>
            </span>
            {(['payment', 'deposit'] as const).map(dir => (
              <div key={dir} className="contents">
                <span className="font-semibold">
                  {dir === 'payment' ? t('Payment') : t('Deposit')}
                </span>
                <select
                  className={selectClass}
                  value={mapping[dir].payee}
                  onChange={e =>
                    setMapping({
                      ...mapping,
                      [dir]: { ...mapping[dir], payee: e.target.value },
                    })
                  }
                >
                  {PAYEE_FIELDS.map(f => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                <select
                  className={selectClass}
                  value={mapping[dir].notes}
                  onChange={e =>
                    setMapping({
                      ...mapping,
                      [dir]: { ...mapping[dir], notes: e.target.value },
                    })
                  }
                >
                  {NOTES_FIELDS.map(f => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>
        <section className="space-y-2">
          <h3 className="font-bold">
            <Trans>Options</Trans>
          </h3>
          {Object.keys(labels).map(k => (
            <label key={k} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!opts[k]}
                onChange={e => setOpts({ ...opts, [k]: e.target.checked })}
                className="size-4 accent-[var(--color-primary)]"
              />
              {labels[k]}
            </label>
          ))}
        </section>
      </div>
    </Dialog>
  );
}
