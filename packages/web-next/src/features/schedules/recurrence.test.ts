import { describe, expect, it } from 'vitest';

import {
  addPattern,
  patternFromStart,
  removePattern,
  setFrequency,
  updatePattern,
} from './recurrence';

const base = {
  frequency: 'monthly' as const,
  interval: 1,
  start: '2026-03-15',
};

describe('recurrence patterns', () => {
  it('creates a day pattern from the start date', () => {
    expect(patternFromStart('2026-03-15')).toEqual({ type: 'day', value: 15 });
  });

  it('adds and removes patterns', () => {
    const added = addPattern(addPattern(base));
    expect(added.patterns).toHaveLength(2);
    expect(removePattern(added, 0).patterns).toHaveLength(1);
  });

  it('clamps weekday patterns to the 5th', () => {
    expect(updatePattern({ type: 'day', value: 20 }, { type: 'MO' })).toEqual({
      type: 'MO',
      value: 5,
    });
    expect(updatePattern({ type: 'FR', value: 2 }, { value: 9 })).toEqual({
      type: 'FR',
      value: 5,
    });
    expect(updatePattern({ type: 'FR', value: 2 }, { value: -1 })).toEqual({
      type: 'FR',
      value: -1,
    });
    expect(updatePattern({ type: 'day', value: 2 }, { value: 31 })).toEqual({
      type: 'day',
      value: 31,
    });
  });

  it('drops patterns for non-monthly frequencies', () => {
    const withPatterns = addPattern(base);
    expect(setFrequency(withPatterns, 'weekly').patterns).toEqual([]);
    expect(setFrequency(withPatterns, 'monthly').patterns).toHaveLength(1);
  });
});
