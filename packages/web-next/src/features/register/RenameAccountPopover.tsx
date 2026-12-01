import type { ReactElement } from 'react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Popover } from '#components/ui/Popover';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';

export function RenameAccountPopover({
  account,
  opened,
  onChange,
  children,
}: {
  account: AccountEntity;
  opened: boolean;
  onChange: (o: boolean) => void;
  children: ReactElement;
}) {
  const { t } = useTranslation();
  const [name, setName] = useState(account.name);
  const queryClient = useQueryClient();
  return (
    <Popover
      opened={opened}
      onChange={o => {
        if (o) setName(account.name);
        onChange(o);
      }}
      width={300}
      position="bottom-start"
      target={children}
    >
      <form
        className="space-y-3"
        onSubmit={async e => {
          e.preventDefault();
          if (name.trim() && name !== account.name) {
            await send('account-update', {
              id: account.id,
              name: name.trim(),
            } as never);
            await queryClient.invalidateQueries({ queryKey: ['accounts'] });
          }
          onChange(false);
        }}
      >
        <TextInput
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          aria-label={t('Account name')}
        />
        <div className="flex justify-end gap-2">
          <Button onClick={() => onChange(false)}>
            <Trans>Cancel</Trans>
          </Button>
          <Button type="submit" variant="primary">
            <Trans>Save</Trans>
          </Button>
        </div>
      </form>
    </Popover>
  );
}
