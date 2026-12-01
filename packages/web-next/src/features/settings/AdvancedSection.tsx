import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';

import { Section } from './Section';
import { useMetadataPrefs } from './useMetadataPrefs';

export function AdvancedSection() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const prefs = useMetadataPrefs();
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };
  return (
    <>
      <Section
        id="ids"
        title={t('IDs')}
        description={t(
          'Identifiers for this budget, useful for the API and for support.',
        )}
      >
        <dl className="grid grid-cols-[120px_1fr] gap-y-1 font-mono text-[13px]">
          <dt className="font-sans text-ink-muted">{t('Budget ID')}</dt>
          <dd className="break-all select-all">{prefs.id ?? '—'}</dd>
          <dt className="font-sans text-ink-muted">{t('Sync ID')}</dt>
          <dd className="break-all select-all">
            {prefs.groupId ?? t('(not synced)')}
          </dd>
        </dl>
      </Section>
      <Section
        id="reset-cache"
        title={t('Reset budget cache')}
        description={t(
          "Rebuilds the budget's calculated values from your transactions. Safe to run; use it if numbers look wrong.",
        )}
        action={
          <Button
            variant="secondary"
            disabled={busy != null}
            onClick={() =>
              void run('cache', async () => {
                await send('reset-budget-cache');
                await queryClient.invalidateQueries();
                toast(t('Budget cache reset'), { tone: 'success' });
              })
            }
          >
            <Trans>Reset budget cache</Trans>
          </Button>
        }
      />
      {prefs.groupId && (
        <Section
          id="reset-sync"
          title={t('Reset sync')}
          description={t(
            "Replaces the copy on the server with this device's data. Other devices will need to download the budget again.",
          )}
          action={
            <Button
              variant="danger"
              disabled={busy != null}
              onClick={() =>
                void run('sync', async () => {
                  const res = (await send('sync-reset')) as {
                    error?: { reason: string };
                  };
                  toast(
                    res?.error
                      ? t('Reset failed: {{reason}}', {
                          reason: res.error.reason,
                        })
                      : t('Sync has been reset'),
                    { tone: res?.error ? 'error' : 'success' },
                  );
                })
              }
            >
              <Trans>Reset sync</Trans>
            </Button>
          }
        />
      )}
      <Section
        id="repair"
        title={t('Repair split transactions')}
        description={t(
          'Fixes split transactions and transfers that got out of balance, for example after a sync problem.',
        )}
        action={
          <Button
            variant="secondary"
            disabled={busy != null}
            onClick={() =>
              void run('repair', async () => {
                const r = (await send(
                  'tools/fix-split-transactions',
                )) as unknown as Record<string, unknown>;
                const fixed = Object.values(r ?? {}).reduce<number>(
                  (a, b) => a + (typeof b === 'number' ? b : 0),
                  0,
                );
                toast(
                  fixed
                    ? t('Repaired {{n}} problems', { n: fixed })
                    : t('No problems found'),
                  { tone: 'success' },
                );
              })
            }
          >
            <Trans>Repair</Trans>
          </Button>
        }
      />
    </>
  );
}
