import { describe, expect, it } from 'vitest';

import {
  adjustImportRows,
  applyMapping,
  dateFormatForOrder,
  dateFormatToOrder,
  guessDateFormat,
  guessDateOrder,
  guessMapping,
  importFileType,
  normalizeFileRows,
  parseDateOrder,
  parseDateWith,
  resolveImportCategory,
} from './importParse';

describe('CSV import helpers', () => {
  it('guesses date formats from samples', () => {
    expect(guessDateFormat(['2026-01-31', '2026-02-01'])).toBe('yyyy-MM-dd');
    expect(guessDateFormat(['31/01/2026', '15/02/2026'])).toBe('dd/MM/yyyy');
  });

  it('parses dates with a format', () => {
    expect(parseDateWith('31/01/2026', 'dd/MM/yyyy')).toBe('2026-01-31');
    expect(parseDateWith('nonsense', 'yyyy-MM-dd')).toBeNull();
  });

  it('maps common column names and applies the mapping', () => {
    const rows = [
      { Date: '2026-01-31', Payee: 'Kroger', Amount: '-12.50', Memo: 'food' },
    ];
    const m = guessMapping(Object.keys(rows[0]), rows);
    const [row] = applyMapping(rows, m);
    expect(row.date).toBe('2026-01-31');
    expect(row.payee_name).toBe('Kroger');
    expect(row.amount).toBe(-1250);
  });
});

describe('adjustImportRows', () => {
  const rows = [
    { date: '2026-01-01', payee_name: 'a', notes: '', amount: -1000 },
    { date: '2026-02-01', payee_name: 'b', notes: '', amount: 2550 },
  ];
  it('drops rows before the since date and scales amounts', () => {
    expect(
      adjustImportRows(rows, { since: '2026-01-15', multiplier: 0.5 }),
    ).toEqual([null, { ...rows[1], amount: 1275 }]);
  });
  it('leaves rows alone without options', () => {
    expect(adjustImportRows(rows, { since: '', multiplier: null })).toEqual(
      rows,
    );
  });
});

describe('applyMapping in/out mode (desktop parity)', () => {
  it('signs the amount from the in/out column', () => {
    const rows = [
      { Date: '2026-11-01', Payee: 'Shop', Amount: '12.50', Type: 'DR' },
      { Date: '2026-11-02', Payee: 'Pay', Amount: '-100', Type: 'CR' },
    ];
    const m = {
      ...guessMapping(['Date', 'Payee', 'Amount', 'Type'], rows),
      inOutMode: true,
      inOut: 'Type',
      outValue: 'DR',
    };
    expect(applyMapping(rows, m).map(r => r.amount)).toEqual([-1250, 10000]);
  });
});

describe('QIF / OFX import helpers', () => {
  it('parses raw dates in desktop orders', () => {
    expect(parseDateOrder('25.11.2026', 'dd mm yyyy')).toBe('2026-11-25');
    expect(parseDateOrder('11/25/26', 'mm dd yy')).toBe('2026-11-25');
    expect(parseDateOrder('20261125', 'yyyy mm dd')).toBe('2026-11-25');
    expect(parseDateOrder('25 Nov 2026', 'dd mm yyyy')).toBe('2026-11-25');
    expect(parseDateOrder('25.11.2026', 'mm dd yyyy')).toBeNull();
    expect(parseDateOrder(undefined, 'yyyy mm dd')).toBeNull();
  });

  it('guesses the order every sample parses with', () => {
    expect(guessDateOrder(['2026-11-25', '2026-12-01'])).toBe('yyyy mm dd');
    expect(guessDateOrder(['25.11.2026', '03.11.2026'])).toBe('dd mm yyyy');
    expect(guessDateOrder(['11/25/2026'])).toBe('mm dd yyyy');
  });

  it('maps file types and CSV formats to desktop orders', () => {
    expect(importFileType('/uploads/file.qif')).toBe('qif');
    expect(importFileType('/uploads/file.TSV')).toBe('csv');
    expect(dateFormatToOrder('dd.MM.yy')).toBe('dd mm yy');
    expect(dateFormatToOrder('yyyyMMdd')).toBe('yyyy mm dd');
    expect(dateFormatForOrder('dd mm yyyy', ['25.11.2026'])).toBe('dd.MM.yyyy');
    expect(dateFormatForOrder('dd mm yyyy', ['2026-11-25'])).toBeNull();
  });

  it('normalizes parsed file rows (decimal amounts, raw QIF dates, flip)', () => {
    const rows = [
      { date: '25.11.2026', amount: -12.34, payee_name: 'Cafe', notes: 'x' },
    ];
    const [qif] = normalizeFileRows(rows, {
      fileType: 'qif',
      dateOrder: 'dd mm yyyy',
      flip: true,
    });
    expect(qif.date).toBe('2026-11-25');
    expect(qif.amount).toBe(1234);
    expect(qif.imported_payee).toBe('Cafe');
    const [ofx] = normalizeFileRows([{ ...rows[0], date: '2026-11-25' }], {
      fileType: 'ofx',
      dateOrder: null,
      flip: false,
    });
    expect(ofx).toMatchObject({ date: '2026-11-25', amount: -1234 });
  });

  it('resolves category names to ids', () => {
    const cats = [{ id: 'c1', name: 'Food' }];
    expect(resolveImportCategory('Food', cats)).toBe('c1');
    expect(resolveImportCategory('Nope', cats)).toBeUndefined();
  });
});
