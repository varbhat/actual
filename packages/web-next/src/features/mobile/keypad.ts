// Calculator keypad state: digits fill from the cents ("1250" → 12.50) when
// the currency has decimals, or are whole units for zero-decimal currencies
// and hidden decimals (desktop's CalculatorAmountInput); + − × ÷ build an
// expression evaluated on "=" or Done.
import { moneyDecimals } from '#lib/format';

export type KeypadState = { expr: string };

const OPS = ['+', '−', '×', '÷'];

/** Last number in the expression (typed digits). */
function lastNumber(expr: string) {
  const m = expr.match(/(\d*)$/);
  return m ? m[1] : '';
}

export function press(state: KeypadState, key: string): KeypadState {
  const { expr } = state;
  if (key === 'clear') return { expr: '' };
  if (key === 'back') return { expr: expr.slice(0, -1) };
  if (OPS.includes(key)) {
    if (!expr) return state;
    return {
      expr: OPS.includes(expr.slice(-1)) ? expr.slice(0, -1) + key : expr + key,
    };
  }
  if (key === '=') {
    const total = evaluate(expr);
    return { expr: total == null ? '' : toExpr(total) };
  }
  if (/^\d$/.test(key)) {
    if (lastNumber(expr).length >= 12) return state;
    return { expr: expr + key };
  }
  return state;
}

/** Cents per typed unit: 1 when digits fill from the cents, 100 for whole units. */
function centsPerUnit(decimals = moneyDecimals()) {
  return 10 ** (2 - Math.min(2, decimals));
}

/** Evaluates the expression (numbers in typed units). Returns cents. */
export function evaluate(
  expr: string,
  decimals = moneyDecimals(),
): number | null {
  if (!expr) return null;
  const unit = centsPerUnit(decimals);
  const tokens = expr.split(/([+−×÷])/).filter(Boolean);
  let total: number | null = null;
  let op = '+';
  for (const tok of tokens) {
    if (OPS.includes(tok)) {
      op = tok;
      continue;
    }
    const n = Number(tok) * unit; // in cents
    if (total == null) total = n;
    // × and ÷ take a plain multiplier ("× 3" means three times, whatever the currency).
    else if (op === '+') total += n;
    else if (op === '−') total -= n;
    else if (op === '×') total = Math.round((total * n) / 100);
    else if (op === '÷') total = n ? Math.round((total / n) * 100) : total;
  }
  return total;
}

/** Keypad expression for an amount in cents (for seeding the keypad). */
export function toExpr(cents: number, decimals = moneyDecimals()) {
  return String(Math.round(cents / centsPerUnit(decimals)));
}

/** Shows the expression with each number formatted as money. */
export function display(
  expr: string,
  format: (cents: number) => string,
  decimals = moneyDecimals(),
) {
  const unit = centsPerUnit(decimals);
  return expr
    .split(/([+−×÷])/)
    .filter(Boolean)
    .map(tok => (OPS.includes(tok) ? ` ${tok} ` : format(Number(tok) * unit)))
    .join('');
}
