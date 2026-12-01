import { describe, expect, it } from 'vitest';

import { parseSummaryContent, summaryTone } from './summaryFormat';

describe('summary content (desktop meta.content)', () => {
  it('reads desktop content as-is', () => {
    const c = {
      type: 'percentage',
      divisorConditions: [],
      divisorConditionsOp: 'or',
      divisorAllTimeDateRange: true,
    };
    expect(parseSummaryContent(JSON.stringify(c))).toEqual(c);
    expect(
      parseSummaryContent(JSON.stringify({ type: 'avgPerTransact' })),
    ).toEqual({ type: 'avgPerTransact' });
  });

  it('maps the legacy avgPerTransaction name', () => {
    expect(
      parseSummaryContent(JSON.stringify({ type: 'avgPerTransaction' })).type,
    ).toBe('avgPerTransact');
  });

  it('falls back to sum', () => {
    expect(parseSummaryContent(undefined)).toEqual({ type: 'sum' });
    expect(parseSummaryContent('not json')).toEqual({ type: 'sum' });
  });

  it('colours by sign', () => {
    expect(summaryTone(5)).toBe('text-success');
    expect(summaryTone(-5)).toBe('text-danger');
    expect(summaryTone(0)).toBe('text-ink-muted');
  });
});
