import { describe, expect, it } from 'vitest';

import { ageClass, changeText, numberTone, toneClass } from './numberTone';

describe('report number tones (desktop reportsNumber*)', () => {
  it('maps the sign to a tone', () => {
    expect(numberTone(5)).toBe('positive');
    expect(numberTone(-5)).toBe('negative');
    expect(numberTone(0)).toBe('neutral');
    expect(numberTone(null)).toBe('neutral');
    expect(toneClass('neutral')).toBe('text-ink-muted');
  });

  it('prefixes changes with + from zero up, like desktop Change', () => {
    expect(changeText(0).startsWith('+')).toBe(true);
    expect(changeText(1234).startsWith('+')).toBe(true);
    expect(changeText(-1234).startsWith('+')).toBe(false);
  });

  it('colours age of money by days', () => {
    expect(ageClass(45)).toBe('text-success');
    expect(ageClass(20)).toBe('text-warning');
    expect(ageClass(3)).toBe('text-danger');
    expect(ageClass(null)).toBe('text-ink-muted');
  });
});
