import { describe, expect, it } from 'vitest';

import { parseColumns, registerLayout } from './columnLayout';

describe('parseColumns', () => {
  it('defaults to every column with running balance hidden', () => {
    const cols = parseColumns(undefined);
    expect(cols.map(c => c.id)).toEqual([
      'date',
      'account',
      'payee',
      'group',
      'category',
      'notes',
      'payment',
      'deposit',
      'balance',
      'cleared',
    ]);
    expect(cols.find(c => c.id === 'balance')?.hidden).toBe(true);
    expect(cols.find(c => c.id === 'group')?.hidden).toBe(true);
  });

  it('keeps stored order, unknown ids, and never hides the date', () => {
    const cols = parseColumns(
      JSON.stringify([
        { id: 'notes', hidden: false },
        { id: 'legacy', hidden: true },
        { id: 'date', hidden: true },
      ]),
    );
    expect(cols.slice(0, 3)).toEqual([
      { id: 'notes', hidden: false },
      { id: 'legacy', hidden: true },
      { id: 'date', hidden: false },
    ]);
    expect(cols).toHaveLength(11);
  });

  it('survives malformed JSON', () => {
    expect(parseColumns('{nope')).toHaveLength(10);
  });
});

describe('registerLayout', () => {
  it('orders visible columns and hides the rest', () => {
    const entries = parseColumns(
      JSON.stringify([
        { id: 'notes', hidden: false },
        { id: 'date', hidden: false },
        { id: 'cleared', hidden: true },
      ]),
    );
    const layout = registerLayout({
      entries,
      showAccount: false,
      canShowBalance: false,
      widths: { payee: 200 },
    });
    expect(layout.css).toContain('[data-col="notes"]{order:1}');
    expect(layout.css).toContain('[data-col="date"]{order:2}');
    expect(layout.css).toContain('[data-col="cleared"]{display:none}');
    expect(layout.css).toContain('[data-col="account"]{display:none}');
    expect(layout.isShown('balance')).toBe(false);
    expect(layout.template.split(' ')).toHaveLength(1 + 6);
    expect(layout.template).toContain('200px');
  });
});
