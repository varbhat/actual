// Actual's configurable sidebar (`sidebar-menu-items`, `sidebar-start-page`).
import { useSyncedPref } from './prefs';

export const SIDEBAR_ITEM_IDS = [
  'budget',
  'reports',
  'schedules',
  'payees',
  'tags',
  'rules',
  'bank-sync',
] as const;
export type SidebarItemId = (typeof SIDEBAR_ITEM_IDS)[number];
export type SidebarItem = { id: SidebarItemId; hidden: boolean };

export const SIDEBAR_PATHS: Record<SidebarItemId, string> = {
  budget: '/budget',
  reports: '/reports',
  schedules: '/schedules',
  payees: '/payees',
  tags: '/tags',
  rules: '/rules',
  'bank-sync': '/bank-sync',
};

export function defaultSidebarItems(): SidebarItem[] {
  return SIDEBAR_ITEM_IDS.map(id => ({
    id,
    hidden: !['budget', 'reports', 'schedules'].includes(id),
  }));
}

function parse(raw: string | undefined): SidebarItem[] {
  try {
    const items = (raw ? JSON.parse(raw) : null) as SidebarItem[] | null;
    if (!Array.isArray(items)) return defaultSidebarItems();
    const known = items.filter(i => SIDEBAR_ITEM_IDS.includes(i.id));
    // Items added in newer versions go at the end, hidden.
    for (const id of SIDEBAR_ITEM_IDS) {
      if (!known.some(i => i.id === id)) known.push({ id, hidden: true });
    }
    return known.map(i => (i.id === 'budget' ? { ...i, hidden: false } : i));
  } catch {
    return defaultSidebarItems();
  }
}

export function useSidebarMenu() {
  const [raw, saveRaw] = useSyncedPref('sidebar-menu-items');
  const [startPage, saveStartPage] = useSyncedPref('sidebar-start-page');
  const items = parse(raw as string | undefined);
  return {
    items,
    startPage: (startPage as SidebarItemId | undefined) ?? 'budget',
    saveItems: (next: SidebarItem[]) => saveRaw(JSON.stringify(next) as never),
    saveStartPage: (id: SidebarItemId) => saveStartPage(id as never),
  };
}
