import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { Landmark, MoreHorizontal, RefreshCw, Search } from 'lucide-react';

import { PageHeader } from '#components/shell/PageHeader';
import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { IconButton } from '#components/ui/IconButton';
import { Menu } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';
import { useAccounts } from '#lib/data';
import { useServerUrl, useServerUser } from '#lib/server';

import { AutomaticSync } from './AutomaticSync';
import { EditSyncAccountDialog } from './EditSyncAccountDialog';
import { ExternalAuthDialog } from './ExternalAuthDialog';
import { LinkAccountsDialog } from './LinkAccountsDialog';
import type { LinkRequest } from './LinkAccountsDialog';
import { providerOf, PROVIDERS } from './providers';
import type { Provider } from './providers';
import { SetupDialog } from './SetupDialog';
import { useProviderStatuses, useSyncAccounts } from './useBankSync';

export function BankSyncPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: url } = useServerUrl();
  const { data: user } = useServerUser(!!url);
  const online = !!url && !!user && !user.offline;
  const { data: statuses } = useProviderStatuses(online);
  const { data: accounts = [] } = useAccounts();
  const sync = useSyncAccounts();
  const [q, setQ] = useState('');
  const [setup, setSetup] = useState<Provider | null>(null);
  const [auth, setAuth] = useState<{
    provider: Provider;
    upgradingId?: string;
  } | null>(null);
  const [link, setLink] = useState<LinkRequest | null>(null);
  const [editing, setEditing] = useState<AccountEntity | null>(null);
  const open = accounts.filter(
    a => !a.closed && a.name.toLowerCase().includes(q.toLowerCase()),
  );
  const linked = accounts.filter(a => a.account_sync_source && !a.closed);

  const startLink = async (provider: Provider, upgradingId?: string) => {
    if (!statuses?.[provider.id]) return setSetup(provider);
    if (!provider.fetchAccounts) return setAuth({ provider, upgradingId });
    try {
      setLink({
        provider,
        accounts: await provider.fetchAccounts(),
        upgradingId,
      });
    } catch (e) {
      toast(
        t('Error contacting {{name}}: {{e}}', {
          name: provider.name,
          e: (e as Error).message,
        }),
        { tone: 'error' },
      );
    }
  };

  const groups = new Map<string, AccountEntity[]>();
  for (const a of open) {
    const key = a.account_sync_source ?? 'unlinked';
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('Bank sync')}
        subtitle={
          online
            ? t(
                'Connect accounts to your bank so transactions come in automatically.',
              )
            : t('Bank sync needs a sync server.')
        }
        actions={
          <Button
            variant="primary"
            disabled={!online || !linked.length || sync.isPending}
            icon={
              <RefreshCw
                className={cn('size-4', sync.isPending && 'animate-spin')}
              />
            }
            onClick={() => sync.mutate(linked)}
          >
            <Trans>Sync all accounts</Trans>
          </Button>
        }
      />
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto bg-band px-6 py-5">
        <div className="mx-auto max-w-5xl space-y-5">
          {!online && (
            <div className="rounded-2xl bg-canvas p-6 text-center shadow-[0_0_0_1px_var(--color-line)]">
              <Landmark
                className="mx-auto mb-2 size-10 text-ink-faint"
                strokeWidth={1.4}
              />
              <p className="font-semibold">
                {url ? t('Bank sync offline') : t('No sync server')}
              </p>
              <p className="mt-1 text-[14px] text-ink-muted">
                {url
                  ? t('The sync server cannot be reached right now.')
                  : t(
                      'Bank sync runs on your Actual sync server. Set one up from the file list to use it.',
                    )}
              </p>
            </div>
          )}
          <section>
            <h2 className="mb-2 text-[13px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
              <Trans>Providers</Trans>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROVIDERS.map(p => {
                const configured = !!statuses?.[p.id];
                return (
                  <div
                    key={p.id}
                    className="flex flex-col rounded-2xl bg-canvas p-4 shadow-[0_0_0_1px_var(--color-line)]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{p.name}</span>
                      <span
                        className={cn(
                          'ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          configured
                            ? 'bg-funded-bg text-funded-ink'
                            : 'bg-zero-bg text-zero-ink',
                        )}
                      >
                        {configured ? t('Configured') : t('Not configured')}
                      </span>
                    </div>
                    <p className="mt-1 flex-1 text-[13px] text-ink-muted">
                      {t(p.description)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant={configured ? 'primary' : 'secondary'}
                        disabled={!online}
                        onClick={() => void startLink(p)}
                      >
                        {configured ? t('Link account') : t('Set up')}
                      </Button>
                      {configured && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={!online}
                          onClick={() => setSetup(p)}
                        >
                          <Trans>Edit setup</Trans>
                        </Button>
                      )}
                      {configured && p.id !== 'enableBanking' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={async () => {
                            for (const f of p.fields) {
                              await send('secret-set', {
                                name: f.name,
                                value: null,
                              });
                            }
                            await queryClient.invalidateQueries({
                              queryKey: ['server', 'bank-sync-status'],
                            });
                          }}
                        >
                          <Trans>Reset credentials</Trans>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="rounded-2xl bg-canvas p-4 shadow-[0_0_0_1px_var(--color-line)]">
            <AutomaticSync />
          </section>
          <section>
            <div className="mb-2 flex items-center gap-3">
              <h2 className="text-[13px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                <Trans>Accounts</Trans>
              </h2>
              <label className="relative ml-auto block">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-faint" />
                <input
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder={t('Filter accounts…')}
                  aria-label={t('Filter accounts')}
                  className="h-8 w-60 rounded-lg border border-line-strong bg-canvas pr-3 pl-8 text-[13px] outline-none focus:border-primary"
                />
              </label>
            </div>
            <div className="overflow-hidden rounded-2xl bg-canvas shadow-[0_0_0_1px_var(--color-line)]">
              {[...groups.entries()].map(([source, list]) => (
                <div key={source}>
                  <div className="bg-surface px-4 py-1.5 text-[12px] font-semibold text-ink-muted">
                    {source === 'unlinked'
                      ? t('Not linked')
                      : (providerOf(source)?.name ?? source)}
                  </div>
                  {list.map(a => (
                    <div
                      key={a.id}
                      className="flex items-center gap-3 border-t border-line px-4 py-2 text-[14px]"
                    >
                      <span className="min-w-0 flex-1 truncate font-semibold">
                        {a.name}
                      </span>
                      {a.bank_sync_status && a.bank_sync_status !== 'ok' && (
                        <span className="rounded-full bg-overspent-bg px-2 text-[11px] font-semibold text-overspent-ink">
                          {a.bank_sync_status}
                        </span>
                      )}
                      <span className="w-48 text-right text-[13px] text-ink-muted">
                        {a.account_sync_source
                          ? a.last_sync
                            ? t('Last sync {{when}}', {
                                when: new Date(
                                  Number(a.last_sync),
                                ).toLocaleString(),
                              })
                            : t('Never synced')
                          : ''}
                      </span>
                      <Menu
                        position="bottom-end"
                        width={200}
                        target={
                          <IconButton label={t('Account sync menu')} size="sm">
                            <MoreHorizontal className="size-4" />
                          </IconButton>
                        }
                      >
                        {a.account_sync_source ? (
                          <>
                            <MenuItem onClick={() => sync.mutate([a])}>
                              <Trans>Sync now</Trans>
                            </MenuItem>
                            <MenuItem onClick={() => setEditing(a)}>
                              <Trans>Edit</Trans>
                            </MenuItem>
                            <MenuItem
                              danger
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    t(
                                      'Unlink "{{name}}" from bank sync? Existing transactions stay.',
                                      { name: a.name },
                                    ),
                                  )
                                ) {
                                  return;
                                }
                                await send('account-unlink', { id: a.id });
                                await queryClient.invalidateQueries();
                              }}
                            >
                              <Trans>Unlink account</Trans>
                            </MenuItem>
                          </>
                        ) : (
                          PROVIDERS.filter(p => statuses?.[p.id]).map(p => (
                            <MenuItem
                              key={p.id}
                              onClick={() => void startLink(p, a.id)}
                            >
                              {t('Link with {{name}}', { name: p.name })}
                            </MenuItem>
                          ))
                        )}
                        {!a.account_sync_source &&
                          !PROVIDERS.some(p => statuses?.[p.id]) && (
                            <MenuItem disabled>
                              <Trans>Set up a provider first</Trans>
                            </MenuItem>
                          )}
                      </Menu>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <SetupDialog
        provider={setup}
        onClose={() => setSetup(null)}
        onDone={() => {
          const p = setup;
          setSetup(null);
          void queryClient
            .invalidateQueries({ queryKey: ['server', 'bank-sync-status'] })
            .then(
              () =>
                p &&
                toast(t('{{name}} is set up', { name: p.name }), {
                  tone: 'success',
                }),
            );
        }}
      />
      {auth && (
        <ExternalAuthDialog
          provider={auth.provider}
          onClose={() => setAuth(null)}
          onAccounts={(accs, requisitionId) => {
            setLink({
              provider: auth.provider,
              accounts: accs,
              requisitionId,
              upgradingId: auth.upgradingId,
            });
            setAuth(null);
          }}
        />
      )}
      <LinkAccountsDialog request={link} onClose={() => setLink(null)} />
      <EditSyncAccountDialog
        account={editing}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
