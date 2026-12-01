import * as monthUtils from '@actual-app/core/shared/months';
import type {
  RuleConditionEntity,
  TimeFrame,
} from '@actual-app/core/types/models';

import {
  normalizeQueryTimeFrameEnd,
  normalizeQueryTimeFrameStart,
} from './queryTimeFrame';

export type QueryConfig = {
  conditions?: RuleConditionEntity[];
  conditionsOp?: 'and' | 'or';
  timeFrame?: TimeFrame;
};

/** JSON shape desktop's "Export query configuration" copies to the clipboard. */
export function exportQueryConfig(config: QueryConfig): string {
  return JSON.stringify(
    {
      conditions: config.conditions ?? [],
      conditionsOp: config.conditionsOp ?? 'and',
      timeFrame: config.timeFrame,
    },
    null,
    2,
  );
}

/**
 * Parses an imported query configuration the way desktop does: it must carry
 * conditions, conditionsOp and timeFrame; dates are normalized. Null if invalid.
 */
export function parseQueryConfig(text: string): QueryConfig | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null) return null;
  const { conditions, conditionsOp, timeFrame } = raw as Record<
    string,
    unknown
  >;
  if (
    !Array.isArray(conditions) ||
    (conditionsOp !== 'and' && conditionsOp !== 'or') ||
    typeof timeFrame !== 'object' ||
    timeFrame === null
  ) {
    return null;
  }
  const tf = timeFrame as Partial<Record<'start' | 'end' | 'mode', unknown>>;
  return {
    conditions: conditions as RuleConditionEntity[],
    conditionsOp,
    timeFrame: {
      start:
        typeof tf.start === 'string' && tf.start
          ? normalizeQueryTimeFrameStart(tf.start)
          : monthUtils.dayFromDate(monthUtils.currentMonth()),
      end:
        typeof tf.end === 'string' && tf.end
          ? normalizeQueryTimeFrameEnd(tf.end)
          : monthUtils.currentDay(),
      mode:
        typeof tf.mode === 'string'
          ? (tf.mode as TimeFrame['mode'])
          : 'sliding-window',
    },
  };
}
