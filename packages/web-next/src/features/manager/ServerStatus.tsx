import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { ChevronDown, Cloud, CloudOff, HardDrive } from 'lucide-react';

import { Menu, MenuDivider } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { send } from '#lib/backend';
import { useServerUrl, useServerUser } from '#lib/server';

/** Actual's LoggedInUser: server state + account menu. */
export function ServerStatus() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: url } = useServerUrl();
  const { data: user } = useServerUser(!!url);
  const label = !url
    ? t('No server')
    : user?.offline
      ? t('Server offline')
      : user
        ? user.displayName || user.userName || t('Server online')
        : t('Not signed in');
  const Icon = !url ? HardDrive : user?.offline ? CloudOff : Cloud;
  const multiuser = user?.loginMethod === 'openid';
  return (
    <Menu
      position="bottom-end"
      width={230}
      target={
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold hover:bg-shell-hover"
        >
          <Icon className="size-4" />
          {label}
          <ChevronDown className="size-4 opacity-70" />
        </button>
      }
    >
      <MenuItem onClick={() => void navigate({ to: '/budgets' })}>
        <Trans>View file list</Trans>
      </MenuItem>
      {url && multiuser && user?.permission === 'ADMIN' && (
        <MenuItem onClick={() => void navigate({ to: '/user-directory' })}>
          <Trans>User directory</Trans>
        </MenuItem>
      )}
      {url && user && !multiuser && (
        <MenuItem onClick={() => void navigate({ to: '/change-password' })}>
          <Trans>Change password</Trans>
        </MenuItem>
      )}
      <MenuItem onClick={() => void navigate({ to: '/config-server' })}>
        {url ? t('Change server URL') : t('Start using a server')}
      </MenuItem>
      {url && user && (
        <>
          <MenuDivider />
          <MenuItem
            onClick={async () => {
              await send('subscribe-sign-out');
              queryClient.clear();
              void navigate({ to: '/login' });
            }}
          >
            <Trans>Sign out</Trans>
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
