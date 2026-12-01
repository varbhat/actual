import * as monthUtils from '@actual-app/core/shared/months';
import { describe, expect, it } from 'vitest';

import {
  endDayOf,
  isDayRange,
  matchPreset,
  monthsIn,
  presetTimeFrame,
  RANGE_PRESETS,
  resolveTimeFrame,
  shiftRange,
  startDayOf,
} from './range';

const now = monthUtils.currentMonth();
const preset = (id: string) => RANGE_PRESETS.find(p => p.id === id)!;

describe('report ranges', () => {
  it('resolves sliding windows relative to today', () => {
    const r = resolveTimeFrame(
      { start: '2020-01', end: '2020-06', mode: 'sliding-window' },
      '2019-01',
    );
    expect(r.end).toBe(now);
    expect(monthsIn(r)).toHaveLength(6);
  });

  it('keeps static ranges', () => {
    expect(
      resolveTimeFrame(
        { start: '2021-03', end: '2021-05', mode: 'static' },
        '2019-01',
      ),
    ).toEqual({ start: '2021-03', end: '2021-05' });
  });

  it('starts "all time" at the earliest transaction', () => {
    expect(
      resolveTimeFrame({ start: '', end: '', mode: 'full' }, '2018-04').start,
    ).toBe('2018-04');
  });

  it('round-trips presets', () => {
    for (const id of ['last3', 'last6', 'last12', 'yearToDate', 'full']) {
      expect(matchPreset(presetTimeFrame(preset(id)))?.id).toBe(id);
    }
  });

  it('defaults to the last six months', () => {
    expect(monthsIn(resolveTimeFrame(undefined, '2010-01'))).toHaveLength(6);
  });
});

describe('day-level report ranges', () => {
  it('keeps static day ranges as picked', () => {
    expect(
      resolveTimeFrame(
        { start: '2026-03-05', end: '2026-03-19', mode: 'static' },
        '2019-01',
      ),
    ).toEqual({ start: '2026-03-05', end: '2026-03-19' });
  });

  it('slides live day ranges by days, ending today', () => {
    const r = resolveTimeFrame(
      { start: '2020-01-01', end: '2020-01-10', mode: 'sliding-window' },
      '2019-01',
    );
    expect(r.end).toBe(monthUtils.currentDay());
    expect(monthUtils.differenceInCalendarDays(r.end, r.start)).toBe(9);
  });

  it('never matches a preset for a day range', () => {
    expect(
      matchPreset({
        start: '2026-03-01',
        end: '2026-03-31',
        mode: 'sliding-window',
      }),
    ).toBeUndefined();
  });

  it('shifts day ranges by their length and month ranges by months', () => {
    expect(shiftRange({ start: '2026-03-05', end: '2026-03-11' }, 1)).toEqual({
      start: '2026-03-12',
      end: '2026-03-18',
    });
    expect(shiftRange({ start: '2026-03-05', end: '2026-03-11' }, -1)).toEqual({
      start: '2026-02-26',
      end: '2026-03-04',
    });
    expect(shiftRange({ start: '2026-01', end: '2026-03' }, 1)).toEqual({
      start: '2026-04',
      end: '2026-06',
    });
  });

  it('maps bounds to days', () => {
    expect(isDayRange({ start: '2026-03-05', end: '2026-03-11' })).toBe(true);
    expect(isDayRange({ start: '2026-03', end: '2026-03' })).toBe(false);
    expect(startDayOf('2026-02')).toBe('2026-02-01');
    expect(endDayOf('2026-02')).toBe('2026-02-28');
    expect(endDayOf('2026-02-10')).toBe('2026-02-10');
  });
});
