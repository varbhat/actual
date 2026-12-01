import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { Dialog } from '#components/ui/Dialog';
import { inputClass } from '#components/ui/inputClass';
import { useMetadataPrefs } from '#features/settings/useMetadataPrefs';
import { send } from '#lib/backend';

import type { Provider } from './providers';

/** Enter a provider's credentials (Actual's *-init modals). */
export function SetupDialog({
  provider,
  onClose,
  onDone,
}: {
  provider: Provider | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const prefs = useMetadataPrefs();
  const [values, setValues] = useState<Record<string, string>>({});
  const [scope, setScope] = useState<'global' | 'file'>('global');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setValues({});
    setError(null);
  }, [provider]);
  if (!provider) return null;
  const save = async () => {
    setError(null);
    if (provider.id === 'enableBanking') {
      const r = (await send('enablebanking-configure', {
        applicationId: values.applicationId ?? '',
        secretKey: values.secretKey ?? '',
      })) as { error?: string };
      if (r?.error) return setError(r.error);
    } else {
      const fileId = scope === 'file' ? (prefs.cloudFileId ?? null) : null;
      for (const f of provider.fields) {
        const r = (await send('secret-set', {
          name: f.name,
          value: values[f.name] ?? '',
          fileId,
        })) as { error?: string; reason?: string };
        if (r?.error) return setError(r.reason || r.error);
      }
    }
    onDone();
  };
  const field = cn(inputClass, 'w-full px-2 py-1.5 text-[14px]');
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Set up {{name}}', { name: provider.name })}
      size={520}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={provider.fields.some(f => !values[f.name])}
            onClick={() => void save()}
          >
            <Trans>Save and continue</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px]">
        <p className="text-ink-muted">
          {t(
            'Credentials are stored on your sync server, never in the budget file.',
          )}
        </p>
        {provider.fields.map(f => (
          <label key={f.name} className="block space-y-1">
            <span className="font-semibold">{t(f.label)}</span>
            {f.multiline ? (
              <textarea
                rows={4}
                className={cn(field, 'font-mono text-[12px]')}
                value={values[f.name] ?? ''}
                onChange={e =>
                  setValues({ ...values, [f.name]: e.target.value })
                }
              />
            ) : (
              <input
                type={f.secret ? 'password' : 'text'}
                className={cn(field, 'h-9')}
                value={values[f.name] ?? ''}
                onChange={e =>
                  setValues({ ...values, [f.name]: e.target.value })
                }
              />
            )}
          </label>
        ))}
        {provider.id !== 'enableBanking' && prefs.cloudFileId && (
          <fieldset className="space-y-1">
            <legend className="font-semibold">
              <Trans>Use these credentials for</Trans>
            </legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={scope === 'global'}
                onChange={() => setScope('global')}
                className="accent-[var(--color-primary)]"
              />
              <Trans>All budgets on this server</Trans>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={scope === 'file'}
                onChange={() => setScope('file')}
                className="accent-[var(--color-primary)]"
              />
              <Trans>This budget only</Trans>
            </label>
          </fieldset>
        )}
        {error && <p className="text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}
