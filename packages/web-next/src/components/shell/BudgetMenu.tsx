import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Menu as MMenu } from '@mantine/core';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import {
  ChevronDown,
  EyeOff,
  FolderOpen,
  History,
  Keyboard,
  KeyRound,
  Landmark,
  ListChecks,
  LogIn,
  LogOut,
  Pencil,
  Server,
  Settings,
  Tag,
  Users,
} from 'lucide-react';

import { Menu, MenuDivider, MenuItem, MenuLabel } from '#components/ui/Menu';
import { send } from '#lib/backend';
import { budgetFileKeys, closeBudget, getOpenBudget } from '#lib/budget-file';
import { useSyncedPref } from '#lib/prefs';
import { useServerUrl, useServerUser } from '#lib/server';

import { BackupsDialog } from './BackupsDialog';
import { RenameBudgetDialog } from './RenameBudgetDialog';
import { openShortcutsHelp } from './ShortcutsHelp';
import { SyncStatusLine } from './SyncStatusLine';
import { ThemeSwitch } from './ThemeSwitch';

export function BudgetMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: budget } = useQuery({
    queryKey: budgetFileKeys.metadata,
    queryFn: getOpenBudget,
  });
  const [privacy, setPrivacy] = useSyncedPref('isPrivacyEnabled');
  const [dialog, setDialog] = useState<'rename' | 'backups' | null>(null);
  const { data: serverUrl } = useServerUrl();
  const { data: user } = useServerUser(!!serverUrl);
  // Desktop's LoggedInUser: server actions close the budget first.
  const closeThen = async (
    to: '/login' | '/change-password' | '/config-server',
  ) => {
    await closeBudget(queryClient);
    void navigate({ to });
  };
  const signOut = async () => {
    await closeBudget(queryClient);
    await send('subscribe-sign-out');
    queryClient.clear();
    void navigate({ to: '/login' });
  };

  return (
    <>
      <Menu
        width={250}
        target={
          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-shell-hover"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-shell-active text-[15px] font-bold">
              {(budget?.budgetName ?? 'A').slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] leading-tight font-bold">
                {budget?.budgetName ?? t('Budget')}
              </span>
              <SyncStatusLine />
            </span>
            <ChevronDown className="size-4 text-shell-muted" />
          </button>
        }
      >
        <MenuLabel>
          <Trans>Current budget</Trans>
        </MenuLabel>
        <MenuItem
          icon={<Pencil className="size-4" />}
          onClick={() => setDialog('rename')}
        >
          <Trans>Rename budget</Trans>
        </MenuItem>
        <MenuItem
          icon={<History className="size-4" />}
          onClick={() => setDialog('backups')}
        >
          <Trans>Load backup…</Trans>
        </MenuItem>
        <MenuItem
          icon={<Settings className="size-4" />}
          onClick={() => void navigate({ to: '/settings' })}
        >
          <Trans>Settings</Trans>
        </MenuItem>
        <MenuItem
          icon={<Users className="size-4" />}
          onClick={() => void navigate({ to: '/payees' })}
        >
          <Trans>Payees</Trans>
        </MenuItem>
        <MenuItem
          icon={<ListChecks className="size-4" />}
          onClick={() => void navigate({ to: '/rules' })}
        >
          <Trans>Rules</Trans>
        </MenuItem>
        <MenuItem
          icon={<Tag className="size-4" />}
          onClick={() => void navigate({ to: '/tags' })}
        >
          <Trans>Tags</Trans>
        </MenuItem>
        <MenuItem
          icon={<Landmark className="size-4" />}
          onClick={() => void navigate({ to: '/bank-sync' })}
        >
          <Trans>Bank sync</Trans>
        </MenuItem>
        <MenuItem
          icon={<EyeOff className="size-4" />}
          onClick={() => setPrivacy(privacy === 'true' ? 'false' : 'true')}
        >
          {privacy === 'true'
            ? t('Disable privacy mode')
            : t('Enable privacy mode')}
        </MenuItem>
        {user?.loginMethod === 'openid' && (
          <MenuItem
            icon={<Users className="size-4" />}
            onClick={() => void navigate({ to: '/user-access' })}
          >
            <Trans>User access management</Trans>
          </MenuItem>
        )}
        {serverUrl &&
          user?.loginMethod === 'openid' &&
          user.permission === 'ADMIN' && (
            <MenuItem
              icon={<Users className="size-4" />}
              onClick={() => void navigate({ to: '/user-directory' })}
            >
              <Trans>User directory</Trans>
            </MenuItem>
          )}
        <MenuDivider />
        <MenuLabel>
          <Trans>Theme</Trans>
        </MenuLabel>
        <div className="px-1.5 pb-1">
          <ThemeSwitch />
        </div>
        {serverUrl ? (
          <>
            <MenuDivider />
            <MenuLabel>
              <Trans>Server</Trans>
            </MenuLabel>
            {!user ? (
              <MenuItem
                icon={<LogIn className="size-4" />}
                onClick={() => void closeThen('/login')}
              >
                <Trans>Sign in</Trans>
              </MenuItem>
            ) : (
              !user.offline &&
              user.loginMethod !== 'openid' && (
                <MenuItem
                  icon={<KeyRound className="size-4" />}
                  onClick={() => void closeThen('/change-password')}
                >
                  <Trans>Change password</Trans>
                </MenuItem>
              )
            )}
            <MenuItem
              icon={<Server className="size-4" />}
              onClick={() => void closeThen('/config-server')}
            >
              <Trans>Change server URL</Trans>
            </MenuItem>
            {user && !user.offline && (
              <MenuItem
                icon={<LogOut className="size-4" />}
                onClick={() => void signOut()}
              >
                <Trans>Sign out</Trans>
              </MenuItem>
            )}
          </>
        ) : (
          <MenuItem
            icon={<Server className="size-4" />}
            onClick={() => void closeThen('/config-server')}
          >
            <Trans>Start using a server</Trans>
          </MenuItem>
        )}
        <MenuDivider />
        <MenuItem
          icon={<Keyboard className="size-4" />}
          shortcut={['?']}
          onClick={openShortcutsHelp}
        >
          <Trans>Keyboard shortcuts</Trans>
        </MenuItem>
        <MenuItem
          icon={<FolderOpen className="size-4" />}
          onClick={async () => {
            await closeBudget(queryClient);
            void navigate({ to: '/budgets' });
          }}
        >
          <Trans>Switch budget file</Trans>
        </MenuItem>
        <MenuItem
          icon={<LogOut className="size-4" />}
          onClick={async () => {
            await closeBudget(queryClient);
            void navigate({ to: '/budgets' });
          }}
        >
          <Trans>Close file</Trans>
        </MenuItem>
        <MMenu.Divider className="hidden" />
      </Menu>
      {dialog === 'rename' && (
        <RenameBudgetDialog
          current={budget?.budgetName ?? ''}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'backups' && budget?.id && (
        <BackupsDialog budgetId={budget.id} onClose={() => setDialog(null)} />
      )}
    </>
  );
}
