import {
  parseNumberFormat,
  setNumberFormat,
} from '@actual-app/core/shared/util';
import { afterEach, describe, expect, it } from 'vitest';

import {
  formatMoney,
  formatMoneyCompact,
  formatMoneyForEdit,
  parseMoney,
  setCurrencyDisplay,
} from './format';

const base = {
  symbol: '',
  position: 'before' as const,
  space: false,
  decimalPlaces: 2,
  hideFraction: false,
};

afterEach(() => {
  setCurrencyDisplay(base);
  setNumberFormat(
    parseNumberFormat({ format: 'comma-dot', hideFraction: false }),
  );
});

describe('formatMoney with a currency (desktop useFormat parity)', () => {
  it('shows no symbol when no currency is set', () => {
    setCurrencyDisplay(base);
    expect(formatMoney(123456)).toBe('1,234.56');
    expect(formatMoney(-4000)).toBe('−40.00');
  });

  it('puts the symbol before, wrapped in bidi marks, with the sign first', () => {
    setCurrencyDisplay({ ...base, symbol: '$' });
    expect(formatMoney(123456)).toBe('‪$‬1,234.56');
    expect(formatMoney(-4000)).toBe('−‪$‬40.00');
    expect(formatMoney(500, { sign: true })).toBe('+‪$‬5.00');
  });

  it('puts the symbol after with a narrow space', () => {
    setNumberFormat(
      parseNumberFormat({ format: 'dot-comma', hideFraction: false }),
    );
    setCurrencyDisplay({
      ...base,
      symbol: '€',
      position: 'after',
      space: true,
    });
    expect(formatMoney(123456)).toBe('1.234,56 €');
  });

  it('uses the currency decimals (JPY) and hidden fractions', () => {
    setCurrencyDisplay({ ...base, symbol: '¥', decimalPlaces: 0 });
    expect(formatMoney(150000)).toBe('‪¥‬1,500');
    setCurrencyDisplay({ ...base, symbol: '$', hideFraction: true });
    expect(formatMoney(150050)).toBe('‪$‬1,501');
  });

  it('edits without the symbol and keeps a stored fraction', () => {
    setCurrencyDisplay({ ...base, symbol: '¥', decimalPlaces: 0 });
    expect(formatMoneyForEdit(150050)).toBe('1,500.50');
    expect(formatMoneyForEdit(150000)).toBe('1,500');
  });

  it('parses typed amounts that include the symbol or code', () => {
    setCurrencyDisplay({
      ...base,
      symbol: '€',
      position: 'after',
      space: true,
    });
    expect(parseMoney('12,50 €'.replace(',', '.'))).toBe(1250);
    expect(parseMoney('€12.50')).toBe(1250);
    expect(parseMoney('EUR 7')).toBe(700);
  });
});

describe('parseMoney (typed amounts, no currency)', () => {
  it('parses plain amounts in the budget number format', () => {
    expect(parseMoney('1,234.50')).toBe(123450);
    expect(parseMoney('12')).toBe(1200);
    expect(parseMoney('')).toBe(0);
    setNumberFormat(
      parseNumberFormat({ format: 'dot-comma', hideFraction: false }),
    );
    expect(parseMoney('1.234,50')).toBe(123450);
  });

  it('evaluates simple arithmetic', () => {
    expect(parseMoney('12.5+3')).toBe(1550);
    expect(parseMoney('10-2.5')).toBe(750);
    expect(parseMoney('4*2.5')).toBe(1000);
    expect(parseMoney('10/4')).toBe(250);
    expect(parseMoney('3x2')).toBe(600);
  });

  it('formats negative and signed amounts with a minus sign', () => {
    expect(formatMoney(-1)).toBe('−0.01');
    expect(formatMoney(0, { sign: true })).toBe('0.00');
  });
});

describe('formatMoneyCompact', () => {
  it('shortens large amounts and keeps the currency', () => {
    expect(formatMoneyCompact(5653)).toBe('57');
    expect(formatMoneyCompact(-16000)).toBe('−160');
    expect(formatMoneyCompact(123456)).toBe('1.2k');
    expect(formatMoneyCompact(200000)).toBe('2k');
    expect(formatMoneyCompact(12345678)).toBe('123k');
    expect(formatMoneyCompact(250000000)).toBe('2.5M');
    setCurrencyDisplay({
      ...base,
      symbol: '€',
      position: 'after',
      space: true,
    });
    setNumberFormat(
      parseNumberFormat({ format: 'dot-comma', hideFraction: false }),
    );
    expect(formatMoneyCompact(123456)).toBe('1,2k\u202F€');
  });
});
