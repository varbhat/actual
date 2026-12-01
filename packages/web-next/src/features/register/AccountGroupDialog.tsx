import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Actual's account-groups modal: pick or create the sidebar group for an account.
import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { cn } from '#components/ui/cn';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';
import { useAccountGroups } from '#lib/data';

export function AccountGroupDialog({
  account,
  onClose,
}: {
  account: AccountEntity | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: groups = [] } = useAccountGroups();
  const [q, setQ] = useState('');
  if (!account) return null;
  const assign = async (groupId: string | null) => {
    await send('account-update', { id: account.id, account_group_id: groupId });
    await queryClient.invalidateQueries();
    onClose();
  };
  const needle = q.trim().toLowerCase();
  const visible = groups.filter(g => g.name.toLowerCase().includes(needle));
  const exact = groups.some(g => g.name.toLowerCase() === needle);
  const row =
    'block w-full rounded-lg px-3 py-2 text-left text-[14px] hover:bg-primary-soft';
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Account group for {{name}}', { name: account.name })}
      size={420}
    >
      <div className="space-y-2">
        <TextInput
          aria-label={t('Find or create a group…')}
          placeholder={t('Find or create a group…')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <button
          type="button"
          onClick={() => void assign(null)}
          className={cn(
            row,
            !account.account_group_id && 'font-semibold text-primary',
          )}
        >
          <Trans>No group (On budget / Off budget)</Trans>
        </button>
        {visible.map(g => (
          <button
            key={g.id}
            type="button"
            onClick={() => void assign(g.id)}
            className={cn(
              row,
              account.account_group_id === g.id && 'font-semibold text-primary',
            )}
          >
            {g.name}
          </button>
        ))}
        {needle && !exact && (
          <button
            type="button"
            onClick={async () => {
              const id = (await send('account-group-create', {
                name: q.trim(),
              })) as string;
              await assign(id);
            }}
            className={cn(row, 'font-semibold text-primary')}
          >
            {t('Create group "{{name}}"', { name: q.trim() })}
          </button>
        )}
      </div>
    </Dialog>
  );
}
