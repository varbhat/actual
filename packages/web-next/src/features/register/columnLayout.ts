// Actual's transaction-table column manager config (synced prefs
// `transaction-table-columns-<view>` with `transaction-table-columns` as the
// budget-wide fallback). JSON: [{ id, hidden }] in display order.
import type { ResizableColumn } from './columns';

export const COLUMN_IDS = [
  'date',
  'account',
  'payee',
  'group',
  'category',
  'notes',
  'payment',
  'deposit',
  'balance',
  'cleared',
] as const;
export type ColumnId = (typeof COLUMN_IDS)[number];
/** Stored entries may include ids web-next doesn't know; they are kept on save. */
export type ColumnEntry = { id: string; hidden: boolean };

const BASE_WIDTH: Record<ColumnId, string> = {
  date: '124px',
  account: 'minmax(110px,0.8fr)',
  payee: 'minmax(140px,1fr)',
  group: 'minmax(110px,0.8fr)',
  category: 'minmax(140px,1fr)',
  notes: 'minmax(120px,1fr)',
  payment: '112px',
  deposit: '112px',
  balance: '120px',
  cleared: '40px',
};

export function isColumnId(id: string): id is ColumnId {
  return (COLUMN_IDS as readonly string[]).includes(id);
}

/** The date column drives keyboard entry, so (as in Actual) it can't be hidden. */
export const isLocked = (id: string) => id === 'date';

/** Parses the pref; unknown/missing ids are tolerated and missing ones appended. */
export function parseColumns(raw: string | undefined): ColumnEntry[] {
  let parsed: ColumnEntry[] = [];
  try {
    const v: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(v)) {
      parsed = v
        .filter(
          (x): x is ColumnEntry =>
            !!x &&
            typeof x === 'object' &&
            typeof (x as ColumnEntry).id === 'string',
        )
        .map(x => ({ id: x.id, hidden: !!x.hidden && !isLocked(x.id) }));
    }
  } catch {
    parsed = [];
  }
  const seen = new Set(parsed.map(x => x.id));
  for (const id of COLUMN_IDS) {
    // Running balance and category group are opt-in, matching Actual's default.
    if (!seen.has(id)) {
      parsed.push({ id, hidden: id === 'balance' || id === 'group' });
    }
  }
  return parsed;
}

/**
 * Grid template plus scoped CSS that orders/hides every `[data-col]` cell, so
 * header, rows, split lines and the editor all follow the same layout
 * without rendering cells in a different order.
 */
export function registerLayout({
  entries,
  showAccount,
  canShowBalance,
  widths = {},
}: {
  entries: ColumnEntry[];
  showAccount: boolean;
  canShowBalance: boolean;
  widths?: Partial<Record<ResizableColumn, number>>;
}) {
  const visible = (e: ColumnEntry) =>
    isColumnId(e.id) &&
    !e.hidden &&
    (e.id !== 'account' || showAccount) &&
    (e.id !== 'balance' || canShowBalance);
  const shown = entries.filter(visible).map(e => e.id as ColumnId);
  const template = [
    '36px',
    ...shown.map(id =>
      widths[id as ResizableColumn]
        ? `${widths[id as ResizableColumn]}px`
        : BASE_WIDTH[id],
    ),
  ].join(' ');
  const rules = COLUMN_IDS.map(id => {
    const i = shown.indexOf(id);
    return i === -1
      ? `[data-register] [data-col="${id}"]{display:none}`
      : `[data-register] [data-col="${id}"]{order:${i + 1}}`;
  });
  return {
    template,
    css: rules.join('\n'),
    isShown: (id: ColumnId) => shown.includes(id),
  };
}
