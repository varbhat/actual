import { describe, expect, it } from 'vitest';

import { forecastWindow, rangeFromToday } from './forecastRange';

describe('forecastWindow', () => {
  it('rolls from today for schedule forecasts', () => {
    expect(rangeFromToday(1, '2026-01-31')).toEqual([
      '2026-01-31',
      '2026-02-27',
    ]);
    expect(forecastWindow({ monthsFromToday: 3 }, '2026-12-15')).toMatchObject({
      start: '2026-12-15',
      end: '2027-03-14',
    });
  });

  it('uses whole months or saved days otherwise', () => {
    expect(
      forecastWindow(
        {
          source: 'tracking-budget',
          monthsFromToday: 3,
          timeFrame: { start: '2026-12', end: '2027-02', mode: 'static' },
        },
        '2026-12-15',
      ),
    ).toMatchObject({ start: '2026-12-01', end: '2027-02-28' });
    expect(
      forecastWindow(
        {
          timeFrame: { start: '2026-12-20', end: '2027-01-10', mode: 'static' },
        },
        '2026-12-15',
      ),
    ).toMatchObject({ start: '2026-12-20', end: '2027-01-10' });
  });
});
