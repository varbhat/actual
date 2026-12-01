import { describe, expect, it } from 'vitest';

import { parseDateInput } from './parseDateInput';

const today = new Date(2026, 5, 15);

describe('parseDateInput', () => {
  it('parses each budget date format', () => {
    expect(parseDateInput('03/04/2026', 'MM/dd/yyyy', today)).toBe(
      '2026-03-04',
    );
    expect(parseDateInput('03/04/2026', 'dd/MM/yyyy', today)).toBe(
      '2026-04-03',
    );
    expect(parseDateInput('2026-03-04', 'yyyy-MM-dd', today)).toBe(
      '2026-03-04',
    );
    expect(parseDateInput('03.04.2026', 'MM.dd.yyyy', today)).toBe(
      '2026-03-04',
    );
    expect(parseDateInput('03.04.2026', 'dd.MM.yyyy', today)).toBe(
      '2026-04-03',
    );
    expect(parseDateInput('03-04-2026', 'dd-MM-yyyy', today)).toBe(
      '2026-04-03',
    );
  });

  it('accepts ISO dates whatever the format', () => {
    expect(parseDateInput('2026-12-31', 'MM/dd/yyyy', today)).toBe(
      '2026-12-31',
    );
  });

  it('assumes the current year when it is left out', () => {
    expect(parseDateInput('3/4', 'MM/dd/yyyy', today)).toBe('2026-03-04');
    expect(parseDateInput('3.4', 'dd.MM.yyyy', today)).toBe('2026-04-03');
    expect(parseDateInput('03-04', 'yyyy-MM-dd', today)).toBe('2026-03-04');
  });

  it('waits for a full year and rejects junk', () => {
    expect(parseDateInput('3/4/2', 'MM/dd/yyyy', today)).toBeNull();
    expect(parseDateInput('', 'MM/dd/yyyy', today)).toBeNull();
    expect(parseDateInput('hello', 'MM/dd/yyyy', today)).toBeNull();
    expect(parseDateInput('13/40/2026', 'MM/dd/yyyy', today)).toBeNull();
  });
});
