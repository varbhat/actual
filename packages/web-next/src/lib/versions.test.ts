import { describe, expect, it } from 'vitest';

import { cmpSemanticVersion, isOutdated } from './versions';

describe('app versions', () => {
  it('compares semantic versions', () => {
    expect(cmpSemanticVersion('26.11.0', 'v26.12.0')).toBeLessThan(0);
    expect(cmpSemanticVersion('v27.0.0', '26.12.3')).toBeGreaterThan(0);
    expect(cmpSemanticVersion('26.11.0+abc1234', '26.11.0')).toBe(0);
  });

  it('only flags known, newer releases', () => {
    expect(isOutdated('26.11.0', 'v26.12.0')).toBe(true);
    expect(isOutdated('26.12.0', 'v26.12.0')).toBe(false);
    expect(isOutdated('26.11.0', 'unknown')).toBe(false);
    expect(isOutdated('dev', 'v26.12.0')).toBe(false);
  });
});
