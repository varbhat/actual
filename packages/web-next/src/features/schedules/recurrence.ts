// Pure helpers for monthly "specific days" patterns, mirroring desktop's
// RecurringSchedulePicker reducer.
import type { RecurConfig, RecurPattern } from '@actual-app/core/types/models';

/** "Last", then 1st…5th: the most a weekday can occur in a month. */
export const MAX_DAY_OF_WEEK_INTERVAL = 5;

export const DAY_OF_MONTH_OPTIONS = Array.from({ length: 31 }, (_, i) => i + 1);

export const WEEKDAY_TYPES = [
  'SU',
  'MO',
  'TU',
  'WE',
  'TH',
  'FR',
  'SA',
] as const satisfies ReadonlyArray<RecurPattern['type']>;

/** A "day N" pattern for the day of month of `start` (yyyy-MM-dd). */
export function patternFromStart(start: string): RecurPattern {
  const day = Number(start.slice(8, 10));
  return { type: 'day', value: Number.isFinite(day) && day > 0 ? day : 1 };
}

/**
 * Apply a change to one pattern; weekday patterns can only be the 1st…5th
 * (or last) of the month, so larger values are clamped like desktop.
 */
export function updatePattern(
  pattern: RecurPattern,
  change: Partial<RecurPattern>,
): RecurPattern {
  const next = { ...pattern, ...change };
  if (next.type !== 'day' && next.value > MAX_DAY_OF_WEEK_INTERVAL) {
    next.value = MAX_DAY_OF_WEEK_INTERVAL;
  }
  return next;
}

export function addPattern(config: RecurConfig): RecurConfig {
  return {
    ...config,
    patterns: [...(config.patterns ?? []), patternFromStart(config.start)],
  };
}

export function removePattern(config: RecurConfig, index: number): RecurConfig {
  return {
    ...config,
    patterns: (config.patterns ?? []).filter((_, i) => i !== index),
  };
}

/** Patterns only apply to monthly schedules; other frequencies drop them. */
export function setFrequency(
  config: RecurConfig,
  frequency: RecurConfig['frequency'],
): RecurConfig {
  return {
    ...config,
    frequency,
    patterns: frequency === 'monthly' ? config.patterns : [],
  };
}
