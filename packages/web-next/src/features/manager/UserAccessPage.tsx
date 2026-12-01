import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { UserAvailable } from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { PageHeader } from '#components/shell/PageHeader';
import { Button } from '#components/ui/Button';
import { toast } from '#components/ui/Toast';
import { selectClass } from '#features/settings/fieldClass';
import { useMetadataPrefs } from '#features/settings/useMetadataPrefs';
import { send } from '#lib/backend';

/** Who can open the current budget file (multi-user servers). */
export function UserAccessPage() {
  const { t } = useTranslation();
  const prefs = useMetadataPrefs();
  const queryClient = useQueryClient();
  const fileId = prefs.cloudFileId;
  const { data: users = [] } = useQuery({
    queryKey: ['server', 'access', fileId],
    enabled: !!fileId,
    queryFn: async () => {
      const r = (await send('access-get-available-users', fileId!)) as
        | UserAvailable[]
        | { error: string };
      return 'error' in r ? [] : r;
    },
  });
  const [newOwner, setNewOwner] = useState('');
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['server', 'access'] });
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('User access management')}
        subtitle={t('Choose who can open this budget.')}
      />
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-6 py-4">
        {!fileId ? (
          <p className="text-ink-muted">
            {t('This budget is not on a server, so it cannot be shared.')}
          </p>
        ) : (
          <div className="max-w-2xl space-y-6">
            <ul className="divide-y divide-line rounded-xl border border-line">
              {users.map(u => (
                <li
                  key={u.userId}
                  className="flex items-center gap-3 px-3 py-2 text-[14px]"
                >
                  <input
                    type="checkbox"
                    aria-label={t('Access for {{name}}', { name: u.userName })}
                    disabled={!!u.owner}
                    checked={!!u.haveAccess || !!u.owner}
                    onChange={async e => {
                      const r = (
                        e.target.checked
                          ? await send('access-add', {
                              fileId,
                              userId: u.userId,
                            })
                          : await send('access-delete-all', {
                              fileId,
                              ids: [u.userId],
                            })
                      ) as { error?: unknown };
                      if (r && 'error' in r && r.error) {
                        toast(String(r.error), { tone: 'error' });
                      }
                      await refresh();
                    }}
                    className="size-4 accent-[var(--color-primary)]"
                  />
                  <span className="flex-1">
                    <span className="font-semibold">
                      {u.displayName || u.userName}
                    </span>{' '}
                    <span className="text-ink-muted">{u.userName}</span>
                  </span>
                  {!!u.owner && (
                    <span className="rounded-full bg-primary-soft px-2 text-[12px] font-semibold text-primary">
                      <Trans>Owner</Trans>
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <section className="space-y-2">
              <h2 className="font-bold">
                <Trans>Transfer ownership</Trans>
              </h2>
              <div className="flex gap-2">
                <select
                  className={selectClass}
                  value={newOwner}
                  onChange={e => setNewOwner(e.target.value)}
                >
                  <option value="">
                    <Trans>Choose a user</Trans>
                  </option>
                  {users
                    .filter(u => !u.owner)
                    .map(u => (
                      <option key={u.userId} value={u.userId}>
                        {u.displayName || u.userName}
                      </option>
                    ))}
                </select>
                <Button
                  variant="danger"
                  disabled={!newOwner}
                  onClick={async () => {
                    const r = (await send('transfer-ownership', {
                      fileId,
                      newUserId: newOwner,
                    })) as { error?: string };
                    toast(r.error ? r.error : t('Ownership transferred'), {
                      tone: r.error ? 'error' : 'success',
                    });
                    await refresh();
                  }}
                >
                  <Trans>Transfer</Trans>
                </Button>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
