// Custom report rows from grouped query data, like desktop-client's
// custom-spreadsheet: one row per split key with a value per interval.
import type { Period } from './periods';
import type { BalanceKind } from './reportNames';

export type ReportRow = {
  /** Stable key ('none' / 'untagged' for the empty bucket). */
  key: string;
  /** Entity id for drill-down (null for uncategorized / no payee). */
  id: string | null;
  name: string;
  total: number;
  byMonth: number[];
  /** Category+Group split: the category's group. */
  group?: { id: string; name: string };
  /** Tag split: the tag combination of this bucket. */
  tags?: string[];
};

export type RowInput = {
  /** Query rows: split key (or notes text for tags), period value, amount. */
  data: Array<{ id: string | null; month: string; amount: number }>;
  periods: Period[];
  bucket: (value: string) => string;
  kind: BalanceKind;
  split: 'category' | 'group' | 'payee' | 'account' | 'tag';
  name: (id: string | null) => string;
  /** Tag split: known tags found in a notes text. */
  tagsOf?: (notes: string) => string[];
  untaggedName?: string;
  groupOf?: (categoryId: string) => { id: string; name: string } | undefined;
  hidden?: Set<string>;
  showHiddenCategories: boolean;
  showUncategorized: boolean;
  showEmpty: boolean;
  sortBy: string;
  /** Position of each id in the budget (for the "Budget" sort). */
  order?: Map<string, number>;
  trimIntervals: boolean;
};

export function buildReportRows(input: RowInput): {
  rows: ReportRow[];
  periods: Period[];
} {
  const { periods, kind } = input;
  const idx = new Map(periods.map((p, i) => [p.key, i]));
  const map = new Map<string, ReportRow>();
  const rowFor = (key: string, make: () => Omit<ReportRow, 'byMonth'>) => {
    let row = map.get(key);
    if (!row) {
      row = { ...make(), byMonth: periods.map(() => 0) };
      map.set(key, row);
    }
    return row;
  };
  for (const r of input.data) {
    let row: ReportRow;
    if (input.split === 'tag') {
      const found = [...new Set(input.tagsOf?.(r.id ?? '') ?? [])].sort();
      if (!found.length && !input.showUncategorized) continue;
      const key = found.length ? found.join(' + ') : 'untagged';
      row = rowFor(key, () => ({
        key,
        id: null,
        name: found.length
          ? found.map(x => `#${x}`).join(' + ')
          : (input.untaggedName ?? ''),
        total: 0,
        tags: found,
      }));
    } else {
      if (!r.id && !input.showUncategorized) continue;
      if (
        r.id &&
        input.split === 'category' &&
        !input.showHiddenCategories &&
        input.hidden?.has(r.id)
      ) {
        continue;
      }
      const key = r.id ?? 'none';
      row = rowFor(key, () => ({
        key,
        id: r.id,
        name: input.name(r.id),
        total: 0,
        group: r.id ? input.groupOf?.(r.id) : undefined,
      }));
    }
    const i = idx.get(input.bucket(r.month));
    if (i != null) row.byMonth[i] += r.amount;
  }
  let rows = [...map.values()];
  for (const row of rows) {
    // Net payment / deposit keep one side of each interval's net amount.
    if (kind === 'netPayment') {
      row.byMonth = row.byMonth.map(v => Math.min(0, v));
    }
    if (kind === 'netDeposit') {
      row.byMonth = row.byMonth.map(v => Math.max(0, v));
    }
    row.total = row.byMonth.reduce((a, b) => a + b, 0);
  }
  if (!input.showEmpty) rows = rows.filter(r => r.total !== 0);

  let outPeriods = periods;
  if (input.trimIntervals && rows.length) {
    const used = periods.map((_, i) => rows.some(r => r.byMonth[i] !== 0));
    const first = used.indexOf(true);
    const last = used.lastIndexOf(true);
    if (first >= 0) {
      outPeriods = periods.slice(first, last + 1);
      rows = rows.map(r => ({
        ...r,
        byMonth: r.byMonth.slice(first, last + 1),
      }));
    }
  }

  const sorters: Record<string, (a: ReportRow, b: ReportRow) => number> = {
    asc: (a, b) => Math.abs(a.total) - Math.abs(b.total),
    desc: (a, b) => Math.abs(b.total) - Math.abs(a.total),
    name: (a, b) => a.name.localeCompare(b.name),
    budget: (a, b) =>
      (a.id ? (input.order?.get(a.id) ?? Infinity) : Infinity) -
        (b.id ? (input.order?.get(b.id) ?? Infinity) : Infinity) ||
      a.name.localeCompare(b.name),
  };
  rows.sort(sorters[input.sortBy] ?? sorters.desc);
  if (input.groupOf && input.split === 'category') {
    // Category+Group: keep each group's categories together (largest group first).
    const groupTotals = new Map<string, number>();
    for (const r of rows) {
      const g = r.group?.id ?? '';
      groupTotals.set(g, (groupTotals.get(g) ?? 0) + Math.abs(r.total));
    }
    const groupRank = new Map(
      [...groupTotals.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([g], i) => [g, i]),
    );
    rows = rows
      .map((r, i) => ({ r, i }))
      .sort(
        (a, b) =>
          (groupRank.get(a.r.group?.id ?? '') ?? 0) -
            (groupRank.get(b.r.group?.id ?? '') ?? 0) || a.i - b.i,
      )
      .map(x => x.r);
  }
  return { rows, periods: outPeriods };
}
