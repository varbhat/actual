import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/TextInput';
import { sendCatch } from '#lib/backend';
import { useFormatDate } from '#lib/useFormatDate';

import { Section } from './Section';

type ApiKey = {
  id: string;
  name: string;
  fileIds: string[];
  createdAt: number;
  permissions?: string[];
};

/** sendCatch result → value, or a thrown error for React Query to hold. */
async function unwrap<T>(
  pending: Promise<{ data?: unknown; error?: unknown }>,
): Promise<T> {
  const { data, error } = await pending;
  if (error) {
    throw new Error(
      typeof error === 'object' && error && 'message' in error
        ? String((error as { message: unknown }).message)
        : String(error),
    );
  }
  return data as T;
}

export function ApiKeysSection({ fileId }: { fileId: string }) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const queryClient = useQueryClient();
  const { data: keys = [], error } = useQuery({
    queryKey: ['server', 'api-keys', fileId],
    // Like desktop: a server without API keys (or a user who can't list
    // them) yields an error value instead of the global "server error"
    // toast, and only this budget's keys are shown.
    queryFn: async () =>
      (await unwrap<ApiKey[]>(sendCatch('api-keys-list'))).filter(k =>
        k.fileIds.includes(fileId),
      ),
  });
  const [name, setName] = useState('');
  const [shared, setShared] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  const onSettled = () =>
    queryClient.invalidateQueries({ queryKey: ['server', 'api-keys'] });
  const create = useMutation({
    mutationFn: () =>
      unwrap<{ key: string }>(
        sendCatch('api-keys-create', {
          name,
          fileIds: [fileId],
          permissions: shared ? ['bank-sync-global'] : [],
        }),
      ),
    onSuccess: r => {
      setCreated(r.key);
      setName('');
    },
    onSettled,
  });
  const revoke = useMutation({
    mutationFn: (id: string) => unwrap(sendCatch('api-keys-revoke', { id })),
    onSettled,
  });
  return (
    <Section
      id="api-keys"
      title={t('API keys')}
      description={t(
        'Keys let scripts and integrations use this budget through the server API. A key is shown only once.',
      )}
    >
      {error && (
        <p className="mb-2 text-[13px] text-ink-muted">
          {t('API keys are not available on this server.')}
        </p>
      )}
      <ul className="mb-3 divide-y divide-line rounded-xl border border-line text-[14px]">
        {keys.map(k => (
          <li key={k.id} className="flex items-center gap-3 px-3 py-2">
            <span className="flex-1 font-semibold">{k.name}</span>
            {k.permissions?.includes('bank-sync-global') && (
              <span className="rounded-full bg-primary-soft px-2 text-[12px] text-primary">
                <Trans>Shared bank sync allowed</Trans>
              </span>
            )}
            <span className="text-[13px] text-ink-muted">
              {formatDate(new Date(k.createdAt).toISOString().slice(0, 10))}
            </span>
            <Button
              size="xs"
              variant="danger"
              onClick={() => revoke.mutate(k.id)}
            >
              <Trans>Revoke</Trans>
            </Button>
          </li>
        ))}
        {keys.length === 0 && (
          <li className="px-3 py-2 text-ink-muted">{t('No API keys yet.')}</li>
        )}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-64">
          <TextInput
            aria-label={t('Key name')}
            placeholder={t('Key name')}
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={shared}
            onChange={e => setShared(e.target.checked)}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Shared bank sync allowed</Trans>
        </label>
        <Button
          variant="secondary"
          disabled={!name}
          onClick={() => create.mutate()}
        >
          <Trans>Add key</Trans>
        </Button>
      </div>
      {created && (
        <p className="mt-3 rounded-lg bg-funded-bg/50 p-2 text-[13px]">
          <Trans>Copy your new key now:</Trans>{' '}
          <code className="font-mono select-all">{created}</code>
        </p>
      )}
    </Section>
  );
}
