import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { UserEntity } from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';
import { selectClass } from '#features/settings/fieldClass';
import { send } from '#lib/backend';

export function UserDialog({
  user,
  opened,
  onClose,
  onSaved,
}: {
  user: UserEntity | null;
  opened: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const [d, setD] = useState({
    userName: '',
    displayName: '',
    role: 'BASIC',
    enabled: true,
  });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (opened) {
      setD(
        user
          ? {
              userName: user.userName,
              displayName: user.displayName,
              role: user.role,
              enabled: user.enabled,
            }
          : { userName: '', displayName: '', role: 'BASIC', enabled: true },
      );
      setError(null);
    }
  }, [opened, user]);
  const save = async () => {
    const payload = {
      ...d,
      owner: user?.owner ?? false,
      ...(user ? { id: user.id } : {}),
    };
    const res = (await send(
      user ? 'user-update' : 'user-add',
      payload as never,
    )) as { error?: string };
    if (res && 'error' in res && res.error) {
      setError(
        res.error === 'user-already-exists'
          ? t('A user with this username already exists.')
          : res.error,
      );
    } else {
      onSaved();
    }
  };
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={user ? t('Edit user') : t('Add user')}
      size={460}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={!d.userName}
            onClick={() => void save()}
          >
            {user ? t('Save') : t('Add')}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px]">
        <label className="block space-y-1">
          <span className="font-semibold">
            <Trans>Username</Trans>
          </span>
          <TextInput
            value={d.userName}
            disabled={user?.owner}
            onChange={e => setD({ ...d, userName: e.target.value })}
          />
          <span className="block text-[12px] text-ink-muted">
            {t('The username registered with your OpenID provider.')}
          </span>
        </label>
        <label className="block space-y-1">
          <span className="font-semibold">
            <Trans>Display name</Trans>
          </span>
          <TextInput
            value={d.displayName}
            onChange={e => setD({ ...d, displayName: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="font-semibold">
            <Trans>Role</Trans>
          </span>
          <select
            className={selectClass}
            disabled={user?.owner}
            value={d.role}
            onChange={e => setD({ ...d, role: e.target.value })}
          >
            <option value="BASIC">
              <Trans>Basic</Trans>
            </option>
            <option value="ADMIN">
              <Trans>Admin</Trans>
            </option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            disabled={user?.owner}
            checked={d.enabled}
            onChange={e => setD({ ...d, enabled: e.target.checked })}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Enabled</Trans>
        </label>
        {error && <p className="text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}
