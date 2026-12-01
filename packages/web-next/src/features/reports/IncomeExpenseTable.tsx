// YNAB "Income v Expense": collapsible Income / Expense sections with group
// sub-headers, one column per month plus Average and Total.
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { useCategories } from '#lib/data';
import { formatMoney, monthLabel } from '#lib/format';

import { monthsIn } from './range';
import type { MonthRange } from './range';
import { SectionRows } from './SectionRows';
import type { Row } from './SectionRows';
import { useBreakdownByMonth } from './useReportData';
import type { ReportFilter } from './useReportData';

export type { Row } from './SectionRows';

export function IncomeExpenseTable({
  range,
  filter,
}: {
  range: MonthRange | null;
  filter: ReportFilter;
}) {
  const { t } = useTranslation();
  const { data: cats } = useCategories();
  const { data = [] } = useBreakdownByMonth(range, filter, 'category');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  if (!range || !cats) return null;
  const months = monthsIn(range);
  const idx = new Map(months.map((m, i) => [m, i]));
  const byCat = new Map<string, number[]>();
  for (const r of data) {
    const key = r.id ?? 'uncategorized';
    const arr =
      byCat.get(key) ??
      byCat
        .set(
          key,
          months.map(() => 0),
        )
        .get(key)!;
    const i = idx.get(r.month);
    if (i != null) arr[i] += r.amount;
  }
  const toggle = (id: string) =>
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const sum = (rows: number[][]) =>
    months.map((_, i) => rows.reduce((s, r) => s + r[i], 0));
  const sections = [true, false].map(income => {
    const groups = cats.grouped
      .filter(g => !!g.is_income === income)
      .map(g => {
        const rows: Row[] = (g.categories ?? [])
          .filter(c => byCat.has(c.id))
          .map(c => ({ id: c.id, name: c.name, values: byCat.get(c.id)! }));
        return {
          id: g.id,
          name: g.name,
          rows,
          total: sum(rows.map(r => r.values)),
        };
      })
      .filter(g => g.rows.length > 0);
    if (!income && byCat.has('uncategorized')) {
      groups.push({
        id: 'uncat',
        name: t('Uncategorized'),
        rows: [
          {
            id: 'u',
            name: t('Uncategorized'),
            values: byCat.get('uncategorized')!,
          },
        ],
        total: byCat.get('uncategorized')!,
      });
    }
    return {
      id: income ? 'income' : 'expense',
      name: income ? t('Income') : t('Expense'),
      groups,
      total: sum(groups.map(g => g.total)),
    };
  });
  const net = months.map((_, i) => sections[0].total[i] + sections[1].total[i]);
  const tail = (v: number[]) => {
    const total = v.reduce((a, b) => a + b, 0);
    return [total / Math.max(1, v.length), total];
  };
  const cells = (v: number[], cls?: string) =>
    [...v, ...tail(v)].map((n, i) => (
      <td
        key={i}
        className={cn(
          'privacy-blur px-3 py-1.5 text-right tabular-nums whitespace-nowrap',
          i >= v.length && 'bg-band font-semibold',
          cls,
        )}
      >
        <span className="privacy-blur">{formatMoney(Math.round(n))}</span>
      </td>
    ));
  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-line text-[11px] tracking-[0.06em] text-ink-muted uppercase">
            <th className="sticky left-0 bg-canvas px-3 py-2 text-left font-semibold">
              <Trans>Category</Trans>
            </th>
            {months.map(m => (
              <th
                key={m}
                className="px-3 py-2 text-right font-semibold whitespace-nowrap"
              >
                {monthLabel(m, 'MMM yyyy')}
              </th>
            ))}
            <th className="bg-band px-3 py-2 text-right font-semibold">
              <Trans>Average</Trans>
            </th>
            <th className="bg-band px-3 py-2 text-right font-semibold">
              <Trans>Total</Trans>
            </th>
          </tr>
        </thead>
        <tbody>
          {sections.map(s => (
            <SectionRows
              key={s.id}
              section={s}
              collapsed={collapsed}
              toggle={toggle}
              cells={cells}
            />
          ))}
          <tr className="border-t-2 border-line-strong font-bold">
            <td className="sticky left-0 bg-canvas px-3 py-2">
              <Trans>Net income</Trans>
            </td>
            {cells(net, 'font-bold')}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
