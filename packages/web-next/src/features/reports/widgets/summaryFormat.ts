import { getNumberFormat } from '@actual-app/core/shared/util';
import type {
  RuleConditionEntity,
  SummaryContent,
} from '@actual-app/core/types/models';

import { formatMoney, moneyDecimals } from '#lib/format';

/** Desktop's fallback when a widget has no (or unreadable) content. */
const DEFAULT_CONTENT: SummaryContent = { type: 'sum' };

/**
 * Reads `meta.content` the way desktop-client stores it: a JSON string of
 * `SummaryContent`. Old values are mapped onto desktop's type names.
 */
export function parseSummaryContent(
  content: string | undefined,
): SummaryContent {
  if (!content) return DEFAULT_CONTENT;
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    return DEFAULT_CONTENT;
  }
  if (!parsed || typeof parsed !== 'object') return DEFAULT_CONTENT;
  const stored: Record<string, unknown> = { ...parsed };
  const type =
    stored.type === 'avgPerTransaction' ? 'avgPerTransact' : stored.type;
  if (type === 'percentage') {
    return {
      ...stored,
      type,
      divisorConditions: Array.isArray(stored.divisorConditions)
        ? (stored.divisorConditions as RuleConditionEntity[])
        : [],
      divisorConditionsOp: stored.divisorConditionsOp === 'or' ? 'or' : 'and',
    } satisfies SummaryContent;
  }
  if (
    type === 'sum' ||
    type === 'avgPerMonth' ||
    type === 'avgPerYear' ||
    type === 'avgPerTransact'
  ) {
    return { ...stored, type } satisfies SummaryContent;
  }
  return { ...stored, type: 'sum' } satisfies SummaryContent;
}

const SUMMARY_TYPES = new Set<string>([
  'sum',
  'avgPerMonth',
  'avgPerYear',
  'avgPerTransact',
  'percentage',
]);

/** Narrows a "Show as" select value. */
export function isSummaryType(value: string): value is SummaryContent['type'] {
  return SUMMARY_TYPES.has(value);
}

/** A plain number in the budget's number format (desktop's `format(v, 'number')`). */
export function formatSummaryNumber(value: number): string {
  return getNumberFormat({ decimalPlaces: moneyDecimals() }).formatter.format(
    value,
  );
}

/**
 * The big summary number: always the absolute value (the colour carries the
 * sign), money rounded to cents, or a percentage with "%".
 */
export function summaryDisplay(
  total: number,
  type: SummaryContent['type'],
): string {
  return type === 'percentage'
    ? `${formatSummaryNumber(Math.abs(total))}%`
    : formatMoney(Math.abs(Math.round(total)));
}

/** Text colour for a summary value: positive green, negative red, zero muted. */
export function summaryTone(total: number): string {
  if (!Number.isFinite(total) || total === 0) return 'text-ink-muted';
  return total < 0 ? 'text-danger' : 'text-success';
}
