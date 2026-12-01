import { describe, expect, it } from 'vitest';

import { exportQueryConfig, parseQueryConfig } from './queryConfigJson';

describe('query config JSON', () => {
  it('round-trips an exported configuration', () => {
    const config = {
      conditions: [],
      conditionsOp: 'or' as const,
      timeFrame: {
        start: '2026-01-01',
        end: '2026-03-31',
        mode: 'static' as const,
      },
    };
    expect(parseQueryConfig(exportQueryConfig(config))).toEqual(config);
  });

  it('normalizes month-shaped dates', () => {
    const parsed = parseQueryConfig(
      JSON.stringify({
        conditions: [],
        conditionsOp: 'and',
        timeFrame: { start: '2026-02', end: '2026-02', mode: 'static' },
      }),
    );
    expect(parsed?.timeFrame?.start).toBe('2026-02-01');
    expect(parsed?.timeFrame?.end).toBe('2026-02-28');
  });

  it('rejects invalid input', () => {
    expect(parseQueryConfig('not json')).toBeNull();
    expect(parseQueryConfig('{"conditions":[]}')).toBeNull();
    expect(parseQueryConfig('null')).toBeNull();
  });
});
