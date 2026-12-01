import { formatMoneyForEdit } from '#lib/format';

export function integerText(cents: number) {
  return formatMoneyForEdit(cents);
}
