import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  Bell,
  CalendarClock,
  ChevronRight,
  FolderOpen,
  Hash,
  KeyRound,
  Landmark,
  ListChecks,
  LogIn,
  LogOut,
  Server,
  Settings,
  Users,
} from 'lucide-react';

import { SharedArrayBufferWarning } from '#components/shell/SharedArrayBufferWarning';
import { ThemeSwitch } from '#components/shell/ThemeSwitch';
import { Switch } from '#components/ui/Switch';
import { useMetadataPrefs } from '#features/settings/useMetadataPrefs';
import { send } from '#lib/backend';
import { closeBudget } from '#lib/budget-file';
import { useSyncedPref } from '#lib/prefs';
import { useServerUrl, useServerUser } from '#lib/server';

import { MobileHeader } from './MobileHeader';

/** Grouped list cards (YNAB app Settings / Actual's mobile settings index). */
export function MobileMore() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const prefs = useMetadataPrefs();
  const [privacy, setPrivacy] = useSyncedPref('isPrivacyEnabled');
  const { data: serverUrl } = useServerUrl();
  const { data: user } = useServerUser(!!serverUrl);
  // Server actions close the budget first (desktop's LoggedInUser / the
  // desktop budget menu).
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
  const action = (
    onClick: () => void,
    icon: ReactNode,
    label: string,
    danger = false,
  ) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-b-0 ${danger ? 'text-danger' : ''}`}
    >
      <span className={danger ? '' : 'text-primary'}>{icon}</span>
      <span className="flex-1 text-[15px]">{label}</span>
    </button>
  );
  const row = (to: string, icon: ReactNode, label: string) => (
    <Link
      to={to}
      className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
    >
      <span className="text-primary">{icon}</span>
      <span className="flex-1 text-[15px]">{label}</span>
      <ChevronRight className="size-4 text-ink-faint" />
    </Link>
  );
  return (
    <div className="flex h-full flex-col">
      <MobileHeader title={t('More')} />
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-3 pb-28">
        <SharedArrayBufferWarning />
        <section className="rounded-2xl bg-card px-4 py-3 shadow-sm">
          <div className="text-[12px] text-ink-muted">
            <Trans>Budget</Trans>
          </div>
          <div className="text-lg font-bold">{prefs.budgetName}</div>
          <button
            type="button"
            onClick={async () => {
              await closeBudget(queryClient);
              void navigate({ to: '/budgets' });
            }}
            className="mt-2 flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2 text-[14px] font-semibold text-primary"
          >
            <FolderOpen className="size-4" /> <Trans>Switch file</Trans>
          </button>
        </section>
        <section className="overflow-hidden rounded-2xl bg-card shadow-sm">
          {row(
            '/schedules',
            <CalendarClock className="size-5" />,
            t('Schedules'),
          )}
          {row('/payees', <Users className="size-5" />, t('Payees'))}
          {row('/rules', <ListChecks className="size-5" />, t('Rules'))}
          {row('/tags', <Hash className="size-5" />, t('Tags'))}
          {row('/bank-sync', <Landmark className="size-5" />, t('Bank sync'))}
          {row(
            '/notifications',
            <Bell className="size-5" />,
            t('Notifications'),
          )}
          {row('/settings', <Settings className="size-5" />, t('Settings'))}
        </section>
        <section className="rounded-2xl bg-card px-4 py-3 shadow-sm">
          <div className="mb-2 text-[12px] font-semibold tracking-wide text-ink-muted uppercase">
            <Trans>Theme</Trans>
          </div>
          <ThemeSwitch />
        </section>
        <section className="overflow-hidden rounded-2xl bg-card shadow-sm">
          {serverUrl ? (
            <>
              {!user
                ? action(
                    () => void closeThen('/login'),
                    <LogIn className="size-5" />,
                    t('Sign in'),
                  )
                : !user.offline &&
                  user.loginMethod !== 'openid' &&
                  action(
                    () => void closeThen('/change-password'),
                    <KeyRound className="size-5" />,
                    t('Change password'),
                  )}
              {action(
                () => void closeThen('/config-server'),
                <Server className="size-5" />,
                t('Change server URL'),
              )}
              {user &&
                !user.offline &&
                action(
                  () => void signOut(),
                  <LogOut className="size-5" />,
                  t('Sign out'),
                  true,
                )}
            </>
          ) : (
            action(
              () => void closeThen('/config-server'),
              <Server className="size-5" />,
              t('Start using a server'),
            )
          )}
        </section>
        <section className="overflow-hidden rounded-2xl bg-card shadow-sm">
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="flex-1 text-[15px]">
              {t('Hide amounts (privacy mode)')}
            </span>
            <Switch
              checked={privacy === 'true'}
              onChange={on => setPrivacy(on ? 'true' : 'false')}
              aria-label={t('Hide amounts (privacy mode)')}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
