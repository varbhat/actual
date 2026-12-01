// Runs bank sync on the `bank-sync-interval` schedule while the app is open.
import { useEffect } from 'react';

import { useAccounts } from '#lib/data';
import { useSyncedPref } from '#lib/prefs';
import { useServerUser } from '#lib/server';

import { useSyncAccounts } from './useBankSync';

const KEY = 'bankSync.lastAutomaticRun';

export function useAutomaticBankSync() {
  const [interval] = useSyncedPref('bank-sync-interval');
  const { data: accounts = [] } = useAccounts();
  const { data: user } = useServerUser();
  const sync = useSyncAccounts();
  const minutes = parseInt(String(interval ?? '0'), 10) || 0;
  const linked = accounts.filter(a => a.account_sync_source && !a.closed);
  const online = !!user && !user.offline;
  useEffect(() => {
    if (!minutes || !linked.length || !online) return;
    const check = () => {
      const last = Number(localStorage.getItem(KEY) ?? 0);
      if (Date.now() - last < minutes * 60_000 || sync.isPending) return;
      localStorage.setItem(KEY, String(Date.now()));
      sync.mutate(linked);
    };
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minutes, linked.length, online]);
}
