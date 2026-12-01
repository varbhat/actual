import { formatMoney } from '#lib/format';

/** Simulation amounts are floats in minor units; round before formatting. */
export function mcMoney(value: number) {
  return formatMoney(Math.round(value));
}
