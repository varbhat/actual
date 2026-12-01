// Pure helpers for the import dialog (CSV mapping, date parsing, amounts).
import {
  amountToInteger,
  looselyParseAmount,
} from '@actual-app/core/shared/util';

export const DATE_FORMATS = [
  'yyyy-MM-dd',
  'yyyy/MM/dd',
  'yyyyMMdd',
  'MM/dd/yyyy',
  'MM/dd/yy',
  'MM-dd-yyyy',
  'dd/MM/yyyy',
  'dd/MM/yy',
  'dd-MM-yyyy',
  'dd.MM.yyyy',
  'dd.MM.yy',
] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

/** Parses `str` with one of the supported formats into yyyy-MM-dd, or null. */
export function parseDateWith(
  str: string | undefined,
  format: DateFormat,
): string | null {
  if (!str) return null;
  const s = str.trim().split(/[ T]/)[0];
  let y: string, m: string, d: string;
  if (format === 'yyyyMMdd') {
    if (!/^\d{8}$/.test(s)) return null;
    [y, m, d] = [s.slice(0, 4), s.slice(4, 6), s.slice(6, 8)];
  } else {
    const parts = s.split(/[-/.]/);
    if (parts.length !== 3) return null;
    const order = format.split(/[-/.]/);
    const map: Record<string, string> = {};
    order.forEach((key, i) => (map[key[0]] = parts[i]));
    y = map.y;
    m = map.M;
    d = map.d;
    if (y.length === 2) y = `20${y}`;
  }
  const mm = m.padStart(2, '0');
  const dd = d.padStart(2, '0');
  const iso = `${y}-${mm}-${dd}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.getUTCMonth() + 1 !== Number(mm)) {
    return null;
  }
  return iso;
}

/** Picks the first format that parses every sample. */
export function guessDateFormat(samples: string[]): DateFormat {
  return (
    DATE_FORMATS.find(f =>
      samples
        .filter(Boolean)
        .slice(0, 20)
        .every(s => parseDateWith(s, f)),
    ) ?? 'yyyy-MM-dd'
  );
}

export type CsvMapping = {
  date: string | null;
  payee: string | null;
  notes: string | null;
  category: string | null;
  amount: string | null;
  inflow: string | null;
  outflow: string | null;
  splitMode: boolean;
  flipAmount: boolean;
  dateFormat: DateFormat;
  /**
   * Desktop's in/out mode: one amount column plus a column saying whether the
   * row is money in or out; rows whose in/out value equals `outValue` are
   * outflows, all others inflows. Overrides split mode.
   */
  inOutMode?: boolean;
  inOut?: string | null;
  outValue?: string;
};

export function guessMapping(
  columns: string[],
  rows: Record<string, string>[],
): CsvMapping {
  const find = (...names: string[]) =>
    columns.find(c => names.some(n => c.toLowerCase().includes(n))) ?? null;
  const date = find('date', 'datum', 'fecha');
  const inflow = find('inflow', 'credit', 'deposit');
  const outflow = find('outflow', 'debit', 'withdraw', 'payment');
  return {
    date,
    payee: find('payee', 'description', 'name', 'merchant'),
    notes: find('memo', 'notes', 'note', 'reference'),
    category: find('category'),
    amount: find('amount', 'value', 'betrag'),
    inflow,
    outflow,
    splitMode: !!(inflow && outflow) && !find('amount'),
    flipAmount: false,
    dateFormat: guessDateFormat(rows.map(r => (date ? r[date] : ''))),
  };
}

export type PreviewRow = {
  date: string | null;
  payee_name: string;
  notes: string;
  category?: string;
  amount: number | null;
  imported_payee?: string;
  imported_id?: string;
};

export function applyMapping(
  rows: Record<string, string>[],
  m: CsvMapping,
): PreviewRow[] {
  return rows.map(r => {
    let amount: number | null = null;
    if (m.splitMode && !m.inOutMode) {
      const inflow = m.inflow ? looselyParseAmount(r[m.inflow] ?? '') : null;
      const outflow = m.outflow ? looselyParseAmount(r[m.outflow] ?? '') : null;
      if (inflow != null || outflow != null) {
        amount = amountToInteger(
          Math.abs(inflow ?? 0) - Math.abs(outflow ?? 0),
        );
      }
    } else if (m.amount) {
      const v = looselyParseAmount(r[m.amount] ?? '');
      if (v != null) amount = amountToInteger(v);
    }
    if (amount != null && m.inOutMode) {
      const isOut =
        (m.inOut ? (r[m.inOut] ?? '') : '').trim() ===
        (m.outValue ?? '').trim();
      amount = isOut ? -Math.abs(amount) : Math.abs(amount);
    }
    if (amount != null && m.flipAmount) amount = -amount;
    const payee = m.payee ? (r[m.payee] ?? '') : '';
    return {
      date: m.date ? parseDateWith(r[m.date], m.dateFormat) : null,
      payee_name: payee,
      imported_payee: payee,
      notes: m.notes ? (r[m.notes] ?? '') : '',
      category: m.category ? r[m.category] : undefined,
      amount,
    };
  });
}

/**
 * Desktop's post-parse import options: drop rows before `since` (yyyy-MM-dd)
 * and scale amounts by `multiplier` (e.g. 0.01 or -1). Rows keep their index
 * as `null` placeholders so per-row selection stays aligned.
 */
export function adjustImportRows(
  rows: PreviewRow[],
  { since, multiplier }: { since: string; multiplier: number | null },
): Array<PreviewRow | null> {
  return rows.map(r => {
    if (since && r.date && r.date < since) return null;
    if (multiplier == null || multiplier === 1 || r.amount == null) return r;
    return { ...r, amount: Math.round(r.amount * multiplier) };
  });
}

/**
 * Desktop's separator-agnostic date orders (QIF imports and the synced
 * `parse-date-<account>-<filetype>` pref use these values).
 */
export const DATE_ORDERS = [
  'yyyy mm dd',
  'yy mm dd',
  'mm dd yyyy',
  'mm dd yy',
  'dd mm yyyy',
  'dd mm yy',
] as const;
export type DateOrder = (typeof DATE_ORDERS)[number];

export function isDateOrder(v: unknown): v is DateOrder {
  return DATE_ORDERS.some(o => o === v);
}

const MONTH_NAMES: Array<[RegExp, string]> = [
  [/\bjan(\.|uary)?\b/i, '01'],
  [/\bfeb(\.|ruary)?\b/i, '02'],
  [/\bmar(\.|ch)?\b/i, '03'],
  [/\bapr(\.|il)?\b/i, '04'],
  [/\bmay\.?\b/i, '05'],
  [/\bjun(\.|e)?\b/i, '06'],
  [/\bjul(\.|y)?\b/i, '07'],
  [/\baug(\.|ust)?\b/i, '08'],
  [/\bsep(\.|t\.?|tember)?\b/i, '09'],
  [/\boct(\.|ober)?\b/i, '10'],
  [/\bnov(\.|ember)?\b/i, '11'],
  [/\bdec(\.|ember)?\b/i, '12'],
];

/**
 * Parses a raw file date in the given order into yyyy-MM-dd, or null — the
 * same rules as desktop's import `parseDate` (any separators, month names,
 * or none at all like `20260131`).
 */
export function parseDateOrder(str: unknown, order: DateOrder): string | null {
  if (typeof str !== 'string') return null;
  const groups = (a: number, b: number) => {
    let s = str;
    for (const [re, n] of MONTH_NAMES) s = s.replace(re, n);
    const parts = s
      .replace(/^[^\d]+/, '')
      .replace(/[^\d]+$/, '')
      .split(/[^\d]+/);
    if (parts.length >= 3) return parts.slice(0, 3);
    const digits = str.replace(/[^\d]/g, '');
    return [digits.slice(0, a), digits.slice(a, a + b), digits.slice(a + b)];
  };
  let y: string, m: string, d: string;
  switch (order) {
    case 'yyyy mm dd':
      [y, m, d] = groups(4, 2);
      break;
    case 'yy mm dd':
      [y, m, d] = groups(2, 2);
      y = `20${y}`;
      break;
    case 'mm dd yy':
      [m, d, y] = groups(2, 2);
      y = `20${y}`;
      break;
    case 'dd mm yyyy':
      [d, m, y] = groups(2, 2);
      break;
    case 'dd mm yy':
      [d, m, y] = groups(2, 2);
      y = `20${y}`;
      break;
    default:
      [m, d, y] = groups(2, 2);
  }
  if (!/^\d{4}$/.test(y) || !/^\d{1,2}$/.test(m) || !/^\d{1,2}$/.test(d)) {
    return null;
  }
  const iso = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCMonth() + 1 !== Number(m) ||
    date.getUTCDate() !== Number(d)
  ) {
    return null;
  }
  return iso;
}

/** The first order that parses every sample (desktop falls back to mm dd yyyy). */
export function guessDateOrder(samples: unknown[]): DateOrder {
  const s = samples.filter(v => typeof v === 'string' && v).slice(0, 20);
  if (!s.length) return 'yyyy mm dd';
  return (
    DATE_ORDERS.find(o => s.every(v => parseDateOrder(v, o))) ?? 'mm dd yyyy'
  );
}

/** Desktop's file type for an import path (prefs are keyed by it). */
export function importFileType(filepath: string): string {
  const m = filepath.match(/\.([^.]*)$/);
  if (!m) return 'ofx';
  const raw = m[1].toLowerCase();
  return raw === 'tsv' || raw === 'txt' ? 'csv' : raw;
}

/** The desktop order a web-next CSV format corresponds to. */
export function dateFormatToOrder(format: DateFormat): DateOrder {
  const parts = format.toLowerCase().split(/[-/.]/);
  if (parts.length === 1) return 'yyyy mm dd';
  return parts.join(' ') as DateOrder;
}

/** A CSV format for a desktop order, picking the separator the samples use. */
export function dateFormatForOrder(
  order: DateOrder,
  samples: string[],
): DateFormat | null {
  const candidates = DATE_FORMATS.filter(f => dateFormatToOrder(f) === order);
  const s = samples.filter(Boolean).slice(0, 20);
  const sep = (f: string) => f.replace(/[a-z]/gi, '')[0] ?? '';
  const ok = candidates.filter(f => s.every(v => parseDateWith(v, f)));
  return ok.find(f => !sep(f) || s[0]?.includes(sep(f))) ?? ok[0] ?? null;
}

/**
 * Turns `transactions-parse-file` output for QIF / OFX / CAMT into preview
 * rows: amounts arrive as decimals (→ integer cents), QIF dates arrive raw
 * and are parsed with `dateOrder`; `flip` negates amounts.
 */
export function normalizeFileRows(
  rows: Array<Record<string, unknown>>,
  {
    fileType,
    dateOrder,
    flip,
  }: { fileType: string; dateOrder: DateOrder | null; flip: boolean },
): PreviewRow[] {
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  return rows.map(r => {
    const raw = typeof r.amount === 'number' ? r.amount : null;
    let amount = raw == null ? null : amountToInteger(raw);
    if (amount != null && flip) amount = -amount;
    const date =
      fileType === 'qif'
        ? dateOrder
          ? parseDateOrder(r.date, dateOrder)
          : null
        : str(r.date) || null;
    const payee = str(r.payee_name);
    return {
      date,
      payee_name: payee,
      imported_payee: str(r.imported_payee) || payee,
      notes: str(r.notes),
      category: str(r.category) || undefined,
      amount,
      imported_id: str(r.imported_id) || undefined,
    };
  });
}

/**
 * File categories are names; like desktop, an exact category-name match
 * becomes its id and anything else is dropped (left uncategorized).
 */
export function resolveImportCategory(
  name: string | undefined,
  categories: Array<{ id: string; name: string }>,
): string | undefined {
  if (!name) return undefined;
  return categories.find(c => c.id !== name && c.name === name)?.id;
}
