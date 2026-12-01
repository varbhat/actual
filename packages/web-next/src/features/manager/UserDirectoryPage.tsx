import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { UserEntity } from '@actual-app/core/types/models';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CirclePlus, Trash2 } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { send } from '#lib/backend';

import { ManagerShell } from './ManagerShell';
import { UserDialog } from './UserDialog';

export function UserDirectoryPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: users = [], error } = useQuery({
    queryKey: ['server', 'users'],
    queryFn: async () => {
      const r = (await send('users-get')) as
        | UserEntity[]
        | { error: string }
        | null;
      if (r && 'error' in r) throw new Error(r.error);
      return r ?? [];
    },
  });
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<UserEntity | null | 'new'>(null);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['server', 'users'] });
  const visible = users.filter(u =>
    `${u.userName} ${u.displayName}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <ManagerShell wide title={t('User directory')}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder={t('Filter users…')}
          aria-label={t('Filter users')}
          className="h-9 w-72 rounded-lg border border-line-strong bg-canvas px-3 text-[14px] outline-none focus:border-primary"
        />
        <div className="ml-auto flex gap-2">
          {selected.size > 0 && (
            <Button
              variant="danger"
              icon={<Trash2 className="size-4" />}
              onClick={async () => {
                await send('user-delete-all', [...selected]);
                setSelected(new Set());
                await refresh();
              }}
            >
              {t('Delete {{count}} users', { count: selected.size })}
            </Button>
          )}
          <Button
            variant="primary"
            icon={<CirclePlus className="size-4" />}
            onClick={() => setEditing('new')}
          >
            <Trans>Add new user</Trans>
          </Button>
        </div>
      </div>
      {error && (
        <p className="mb-3 text-danger">
          {t('Could not load users: {{e}}', { e: (error as Error).message })}
        </p>
      )}
      <div className="overflow-hidden rounded-2xl bg-canvas shadow-[0_0_0_1px_var(--color-line)]">
        <div className="grid h-9 grid-cols-[40px_1fr_1fr_100px_90px_80px] items-center gap-2 border-b border-line px-3 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
          <div />
          <div>
            <Trans>Username</Trans>
          </div>
          <div>
            <Trans>Display name</Trans>
          </div>
          <div>
            <Trans>Role</Trans>
          </div>
          <div>
            <Trans>Enabled</Trans>
          </div>
          <div>
            <Trans>Owner</Trans>
          </div>
        </div>
        {visible.map(u => (
          <div
            key={u.id}
            onClick={() => setEditing(u)}
            className="grid h-11 cursor-pointer grid-cols-[40px_1fr_1fr_100px_90px_80px] items-center gap-2 border-b border-line px-3 text-[14px] last:border-b-0 hover:bg-surface/60"
          >
            <input
              type="checkbox"
              disabled={u.owner}
              aria-label={t('Select user')}
              checked={selected.has(u.id)}
              onClick={e => e.stopPropagation()}
              onChange={() =>
                setSelected(prev => {
                  const n = new Set(prev);
                  if (n.has(u.id)) n.delete(u.id);
                  else n.add(u.id);
                  return n;
                })
              }
              className="mx-auto size-3.5 accent-[var(--color-primary)]"
            />
            <div className="truncate font-semibold">{u.userName}</div>
            <div className="truncate">{u.displayName}</div>
            <div>{u.role === 'ADMIN' ? t('Admin') : t('Basic')}</div>
            <div>{u.enabled ? '✓' : '—'}</div>
            <div>{u.owner ? '✓' : ''}</div>
          </div>
        ))}
      </div>
      <UserDialog
        opened={editing != null}
        user={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          void refresh();
        }}
      />
    </ManagerShell>
  );
}
