// Desktop's report number colours (theme.reportsNumberPositive / Negative /
// Neutral) mapped onto web-next's success / danger / muted tokens.
import { formatMoney } from '#lib/format';

export type NumberTone = 'positive' | 'negative' | 'neutral';

/** Positive green, negative red, zero (or unknown) muted. */
export function numberTone(value: number | null | undefined): NumberTone {
  if (value == null || !Number.isFinite(value) || value === 0) return 'neutral';
  return value < 0 ? 'negative' : 'positive';
}

export function toneClass(tone: NumberTone): string {
  return tone === 'positive'
    ? 'text-success'
    : tone === 'negative'
      ? 'text-danger'
      : 'text-ink-muted';
}

/** Desktop's `Change`: "+" for zero and up, the formatted amount's minus below. */
export function changeText(amount: number): string {
  return `${amount >= 0 ? '+' : ''}${formatMoney(amount)}`;
}

/** Desktop's age-of-money colours: 30+ days good, 14+ getting there, else red. */
export function ageClass(age: number | null | undefined): string {
  if (age == null) return 'text-ink-muted';
  if (age >= 30) return 'text-success';
  if (age >= 14) return 'text-warning';
  return 'text-danger';
}
