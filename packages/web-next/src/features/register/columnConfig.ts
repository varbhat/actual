// Synced-pref storage for the register column manager.
import { send } from '#lib/backend';
import { useSyncedPref, useSyncedPrefs } from '#lib/prefs';

import { parseColumns } from './columnLayout';
import type { ColumnEntry } from './columnLayout';

export { registerLayout } from './columnLayout';

export function useRegisterColumns(view: string) {
  const prefs = useSyncedPrefs();
  const [own, setOwnRaw] = useSyncedPref(`transaction-table-columns-${view}`);
  const [, setGlobal] = useSyncedPref('transaction-table-columns');
  const entries = parseColumns(own || prefs['transaction-table-columns']);
  const save = (next: ColumnEntry[], applyToAll: boolean) => {
    const json = JSON.stringify(next);
    if (!applyToAll) return setOwnRaw(json);
    setGlobal(json);
    // Like Actual: "apply to all" also clears every per-view override.
    for (const key of Object.keys(prefs)) {
      if (
        key.startsWith('transaction-table-columns-') &&
        prefs[key as keyof typeof prefs]
      ) {
        void send('preferences/save', { id: key as never, value: '' });
      }
    }
  };
  return { entries, save };
}
