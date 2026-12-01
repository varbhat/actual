import { parseMoney } from '#lib/format';

export function amountOf(d: { payment: string; deposit: string }) {
  return (parseMoney(d.deposit) ?? 0) - (parseMoney(d.payment) ?? 0);
}
