// Money and date formatting. Amounts are integers in cents, as in loot-core.
import * as monthUtils from '@actual-app/core/shared/months';
import {
  currencyToInteger,
  getNumberFormat,
  integerToCurrency,
} from '@actual-app/core/shared/util';

export type CurrencyDisplay = {
  /** Symbol of the budget's currency; empty when no currency is set. */
  symbol: string;
  position: 'before' | 'after';
  /** Narrow no-break space between symbol and amount. */
  space: boolean;
  /** The currency's own decimal places (0 for JPY, …). */
  decimalPlaces: number;
  /** Budget "hide decimal places" setting. */
  hideFraction: boolean;
};

let currencyDisplay: CurrencyDisplay = {
  symbol: '',
  position: 'before',
  space: false,
  decimalPlaces: 2,
  hideFraction: false,
};

/** Called whenever the synced prefs load (lib/prefs), like desktop's useFormat. */
export function setCurrencyDisplay(next: CurrencyDisplay) {
  currencyDisplay = next;
}

/** Decimal places amounts are shown (and typed on the keypad) with. */
export function moneyDecimals() {
  return currencyDisplay.hideFraction ? 0 : currencyDisplay.decimalPlaces;
}

/** Currency symbol around an already formatted number (desktop's applyCurrencyStyling). */
function withSymbol(text: string) {
  const { symbol, position, space } = currencyDisplay;
  if (!symbol) return text;
  const gap = space ? '\u202F' : '';
  return position === 'after'
    ? `${text}${gap}${symbol}`
    : `\u202A${symbol}\u202C${gap}${text}`;
}

/**
 * Formats cents for display the way desktop-client's `useFormat` does: the
 * budget's number format, the currency's decimal places (unless decimals are
 * hidden), and its symbol before/after with an optional space. Negatives get
 * a leading minus before the symbol ("−$40.00").
 */
export function formatMoney(
  amount: number | null | undefined,
  {
    sign = false,
    decimals,
    symbol = true,
  }: { sign?: boolean; decimals?: number; symbol?: boolean } = {},
) {
  const value = Math.round(amount ?? 0);
  const formatter = getNumberFormat({
    decimalPlaces: decimals ?? moneyDecimals(),
  }).formatter;
  const number = integerToCurrency(Math.abs(value), formatter);
  const text = symbol ? withSymbol(number) : number;
  const prefix = value < 0 ? '−' : sign && value > 0 ? '+' : '';
  return `${prefix}${text}`;
}

/**
 * Short amount for tight spaces (calendar cells, chart labels): whole units
 * below 1,000, then 1.2k / 3.4M, in the budget's number format and currency.
 */
export function formatMoneyCompact(amount: number | null | undefined) {
  const value = Math.round(amount ?? 0);
  const units = Math.abs(value) / 100;
  const [scaled, suffix] =
    units >= 1e6
      ? [units / 1e6, 'M']
      : units >= 1e3
        ? [units / 1e3, 'k']
        : [units, ''];
  const decimals = suffix && scaled < 100 ? 1 : 0;
  const formatter = getNumberFormat({ decimalPlaces: decimals }).formatter;
  // Trim a trailing ",0"/".0" so 2.0k reads 2k.
  const number = formatter.format(scaled).replace(/[.,]0$/, '') + suffix;
  return `${value < 0 ? '−' : ''}${withSymbol(number)}`;
}

/** Number for editing fields: no symbol, keeps a stored fraction (desktop's forEdit). */
export function formatMoneyForEdit(amount: number) {
  const decimals = currencyDisplay.hideFraction
    ? 0
    : amount % 100 !== 0
      ? 2
      : currencyDisplay.decimalPlaces;
  return formatMoney(amount, { decimals, symbol: false });
}

/** Parses user input ("1,234.50", "12.5+3") into cents. Supports simple arithmetic. */
export function parseMoney(input: string): number | null {
  const { symbol } = currencyDisplay;
  const trimmed = (symbol ? input.split(symbol).join('') : input)
    .replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    // Letters (currency codes like EUR) go, except a lone x used as multiply.
    .replace(/\p{L}+/gu, m => (m === 'x' || m === 'X' ? m : ''))
    .replace(/[$€£¥₹₩₽₺₪₫₱₦₴₸₲₵¢]/g, '')
    .trim();
  if (trimmed === '') return 0;
  if (/^[\d.,\s]+([+\-*/x×÷][\d.,\s]+)+$/.test(trimmed)) {
    const expr = trimmed.replace(/[x×]/g, '*').replace(/÷/g, '/');
    const parts = expr.split(/([+\-*/])/).map(p => p.trim());
    let acc = currencyToInteger(parts[0]) ?? 0;
    for (let i = 1; i < parts.length; i += 2) {
      const n = currencyToInteger(parts[i + 1]) ?? 0;
      const op = parts[i];
      acc =
        op === '+'
          ? acc + n
          : op === '-'
            ? acc - n
            : op === '*'
              ? Math.round((acc * n) / 100)
              : n
                ? Math.round((acc / n) * 100)
                : acc;
    }
    return acc;
  }
  return currencyToInteger(trimmed);
}

export function monthLabel(month: string, format = 'MMM yyyy') {
  return monthUtils.format(month, format);
}

export { monthUtils };
