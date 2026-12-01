import { describe, expect, it } from 'vitest';

import { monthsShown, numPossibleMonths } from './monthCount';

describe('numPossibleMonths', () => {
  it('follows desktop thresholds after the category column', () => {
    expect(numPossibleMonths(600, 200)).toBe(1);
    expect(numPossibleMonths(900, 200)).toBe(2);
    expect(numPossibleMonths(1100, 200)).toBe(3);
    expect(numPossibleMonths(1400, 200)).toBe(4);
    expect(numPossibleMonths(1600, 200)).toBe(5);
    expect(numPossibleMonths(2400, 200)).toBe(6);
  });

  it('accounts for an expanded category column', () => {
    expect(numPossibleMonths(1350, 400)).toBe(3);
  });
});

describe('monthsShown', () => {
  it('caps the preference by what fits', () => {
    expect(monthsShown(6, 4)).toBe(4);
    expect(monthsShown(2, 6)).toBe(2);
    expect(monthsShown(undefined, 6)).toBe(1);
    expect(monthsShown(12, 12)).toBe(6);
  });
});
