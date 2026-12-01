import { useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';

import { PROVIDERS } from './providers';
import type { ProviderId } from './providers';

export function useProviderStatuses(enabled: boolean) {
  return useQuery({
    queryKey: ['server', 'bank-sync-status'],
    enabled,
    queryFn: async () => {
      const entries = await Promise.all(
        PROVIDERS.map(async p => {
          try {
            // loot-core's post() unwraps the server's `{ status, data }`, so the
            // handlers return `{ configured }` (same as desktop-client reads it).
            const r = (await send(p.status as never)) as {
              configured?: boolean;
              data?: { configured?: boolean };
              error?: string;
            };
            return [p.id, !!(r?.configured ?? r?.data?.configured)] as const;
          } catch {
            return [p.id, false] as const;
          }
        }),
      );
      return Object.fromEntries(entries) as Record<ProviderId, boolean>;
    },
  });
}

export function useSyncAccounts() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  return useMutation({
    // Key lets the sidebar show which accounts are syncing (useSyncingAccountIds).
    mutationKey: ['bank-sync'],
    mutationFn: async (accounts: AccountEntity[]) => {
      const simple = accounts
        .filter(a => a.account_sync_source === 'simpleFin')
        .map(a => a.id);
      const other = accounts
        .filter(
          a => a.account_sync_source && a.account_sync_source !== 'simpleFin',
        )
        .map(a => a.id);
      const errors: string[] = [];
      let updated = 0;
      if (simple.length) {
        const res = (await send('simplefin-batch-sync', {
          ids: simple,
        })) as Array<{
          res: {
            errors: Array<{ message: string }>;
            updatedAccounts: string[];
          };
        }>;
        for (const r of res) {
          errors.push(...r.res.errors.map(e => e.message));
          updated += r.res.updatedAccounts.length;
        }
      }
      if (other.length) {
        const r = (await send('accounts-bank-sync', { ids: other })) as {
          errors: Array<{ message: string }>;
          updatedAccounts: string[];
        };
        errors.push(...r.errors.map(e => e.message));
        updated += r.updatedAccounts.length;
      }
      return { errors, updated };
    },
    onSuccess: ({ errors, updated }) => {
      if (errors.length) {
        toast(errors.join('\n'), { tone: 'error' });
      } else {
        toast(
          updated === 1
            ? t('Synced 1 account')
            : updated
              ? t('Synced {{count}} accounts', { count: updated })
              : t('Everything is up to date'),
          { tone: 'success' },
        );
      }
    },
    onSettled: () => queryClient.invalidateQueries(),
  });
}
