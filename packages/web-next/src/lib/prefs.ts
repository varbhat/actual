import { getCurrency } from '@actual-app/core/shared/currencies';
// Synced (per-budget), global and metadata preferences, via TanStack Query.
import {
  parseNumberFormat,
  setNumberFormat,
} from '@actual-app/core/shared/util';
import type { GlobalPrefs, SyncedPrefs } from '@actual-app/core/types/prefs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from './backend';
import { setCurrencyDisplay } from './format';

export const prefKeys = {
  synced: ['preferences', 'synced'] as const,
  global: ['preferences', 'global'] as const,
};

/** Loads synced prefs and applies number formatting globally, like desktop-client. */
export async function loadSyncedPrefs(): Promise<SyncedPrefs> {
  const prefs = await send('preferences/get');
  setNumberFormat(
    parseNumberFormat({
      format: prefs.numberFormat,
      hideFraction: prefs.hideFraction,
    }),
  );
  // Currency symbol, position, space and decimals for formatMoney (desktop's useFormat).
  const currency = getCurrency(prefs.defaultCurrencyCode || '');
  setCurrencyDisplay({
    symbol: currency.code ? currency.symbol : '',
    position: prefs.currencySymbolPosition === 'after' ? 'after' : 'before',
    space: String(prefs.currencySpaceBetweenAmountAndSymbol) === 'true',
    decimalPlaces: currency.decimalPlaces,
    hideFraction: String(prefs.hideFraction) === 'true',
  });
  return prefs;
}

export function useSyncedPrefs() {
  return (
    useQuery({ queryKey: prefKeys.synced, queryFn: loadSyncedPrefs }).data ?? {}
  );
}

export function useSyncedPref<K extends keyof SyncedPrefs>(key: K) {
  const prefs = useSyncedPrefs();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (value: SyncedPrefs[K]) =>
      send('preferences/save', { id: key, value: value as string }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: prefKeys.synced }),
  });
  return [prefs[key], save.mutate] as const;
}

export function useGlobalPrefs() {
  return (
    useQuery({
      queryKey: prefKeys.global,
      queryFn: () => send('load-global-prefs'),
    }).data ?? ({} as GlobalPrefs)
  );
}

export function useSaveGlobalPrefs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (prefs: Partial<GlobalPrefs>) =>
      send('save-global-prefs', prefs),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: prefKeys.global }),
  });
}
