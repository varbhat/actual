import { describe, expect, it } from 'vitest';

import type { NewsEntry } from './news';
import { getNewestDate, getReleaseToNotify } from './newsRelease';

const entry = (
  date: string,
  version?: string,
  type: NewsEntry['type'] = 'release',
): NewsEntry => ({
  id: date,
  type,
  title: version ?? 'post',
  date,
  version,
  url: '',
  body: '',
});

describe('getReleaseToNotify', () => {
  const entries = [
    entry('2026-01-01', '26.1.0'),
    entry('2026-02-01', '26.2.0'),
    entry('2026-02-15', undefined, 'post'),
    entry('2026-03-01', '26.3.0'),
  ];

  it('announces nothing before a baseline date exists', () => {
    expect(getReleaseToNotify(entries, '26.3.0', undefined)).toBeUndefined();
  });

  it('picks the newest unseen release the client already runs', () => {
    expect(getReleaseToNotify(entries, '26.2.0', '2026-01-15')?.version).toBe(
      '26.2.0',
    );
    expect(getReleaseToNotify(entries, '26.3.0', '2026-01-15')?.version).toBe(
      '26.3.0',
    );
  });

  it('ignores releases already seen and posts', () => {
    expect(getReleaseToNotify(entries, '26.3.0', '2026-03-01')).toBeUndefined();
  });

  it('ignores a non-numeric client version', () => {
    expect(getReleaseToNotify(entries, 'dev', '2025-12-01')).toBeUndefined();
  });
});

describe('getNewestDate', () => {
  it('finds the latest date', () => {
    expect(
      getNewestDate([
        entry('2026-01-01'),
        entry('2026-03-01'),
        entry('2026-02-01'),
      ]),
    ).toBe('2026-03-01');
    expect(getNewestDate([])).toBeUndefined();
  });
});
