import { describe, expect, it } from 'vitest';

import { display, evaluate, press, toExpr } from './keypad';

const typeKeys = (keys: string[]) =>
  keys.reduce((s, k) => press(s, k), { expr: '' });

describe('keypad', () => {
  it('fills amounts from the cents', () => {
    expect(evaluate(typeKeys(['1', '2', '5', '0']).expr)).toBe(1250);
  });

  it('adds and subtracts in cents', () => {
    expect(
      evaluate(typeKeys(['1', '0', '0', '0', '+', '2', '5', '0']).expr),
    ).toBe(1250);
    expect(
      evaluate(typeKeys(['1', '0', '0', '0', '−', '2', '5', '0']).expr),
    ).toBe(750);
  });

  it('multiplies and divides by plain numbers', () => {
    // 10.00 × 3.00 → 30.00 ; 10.00 ÷ 4.00 → 2.50
    expect(
      evaluate(typeKeys(['1', '0', '0', '0', '×', '3', '0', '0']).expr),
    ).toBe(3000);
    expect(
      evaluate(typeKeys(['1', '0', '0', '0', '÷', '4', '0', '0']).expr),
    ).toBe(250);
  });

  it('replaces a trailing operator and ignores a leading one', () => {
    expect(typeKeys(['+']).expr).toBe('');
    expect(typeKeys(['5', '+', '−']).expr).toBe('5−');
  });

  it('supports backspace, clear and equals', () => {
    expect(typeKeys(['1', '2', 'back']).expr).toBe('1');
    expect(typeKeys(['1', '2', 'clear']).expr).toBe('');
    expect(typeKeys(['1', '0', '0', '+', '5', '0', '=']).expr).toBe('150');
  });

  it('formats each number in the expression', () => {
    expect(display('1250+50', n => (n / 100).toFixed(2))).toBe('12.50 + 0.50');
  });

  it('uses whole units for zero-decimal currencies (JPY)', () => {
    expect(evaluate('1250', 0)).toBe(125000);
    expect(evaluate('1000×3', 0)).toBe(300000);
    expect(toExpr(125000, 0)).toBe('1250');
    expect(display('1250', n => String(n / 100), 0)).toBe('1250');
  });
});
