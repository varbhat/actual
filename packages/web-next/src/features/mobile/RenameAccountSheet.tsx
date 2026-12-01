import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { useAutoFocus } from '#lib/useAutoFocus';

import { Sheet } from './Sheet';

/** Rename account (YNAB's small rename dialog, as a bottom sheet). */
export function RenameAccountSheet({
  account,
  opened,
  onClose,
}: {
  account: AccountEntity;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [name, setName] = useState(account.name);
  const ref = useAutoFocus<HTMLInputElement>(opened);
  return (
    <Sheet opened={opened} onClose={onClose} title={t('Rename account')}>
      <form
        className="space-y-3 px-4 pb-6"
        onSubmit={async e => {
          e.preventDefault();
          if (name.trim() && name.trim() !== account.name) {
            await send('account-update', {
              id: account.id,
              name: name.trim(),
            } as never);
            await queryClient.invalidateQueries({ queryKey: ['accounts'] });
          }
          onClose();
        }}
      >
        <input
          ref={ref}
          aria-label={t('Account name')}
          value={name}
          onChange={e => setName(e.target.value)}
          className="h-12 w-full rounded-xl border border-line-strong bg-canvas px-3 text-[16px] outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="h-12 w-full rounded-xl bg-primary font-semibold text-white"
        >
          <Trans>Save</Trans>
        </button>
      </form>
    </Sheet>
  );
}
