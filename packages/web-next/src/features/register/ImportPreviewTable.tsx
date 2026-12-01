import { Trans } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

import type { PreviewRow } from './importParse';

export function ImportPreviewTable({
  rows,
  included,
  duplicates,
  onToggle,
}: {
  rows: PreviewRow[];
  included: boolean[];
  duplicates: Set<number>;
  onToggle: (i: number) => void;
}) {
  return (
    <div className="scrollbar-thin max-h-72 overflow-auto rounded-lg border border-line">
      <table className="w-full text-[13px]">
        <thead className="sticky top-0 bg-surface text-[11px] tracking-[0.06em] text-ink-muted uppercase">
          <tr>
            <th className="w-8" />
            <th className="py-2 text-left font-semibold">
              <Trans>Date</Trans>
            </th>
            <th className="text-left font-semibold">
              <Trans>Payee</Trans>
            </th>
            <th className="text-left font-semibold">
              <Trans>Notes</Trans>
            </th>
            <th className="pr-3 text-right font-semibold">
              <Trans>Amount</Trans>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const invalid = !r.date || r.amount == null;
            return (
              <tr
                key={i}
                className={cn(
                  'border-t border-line',
                  (!included[i] || invalid) && 'text-ink-faint',
                )}
              >
                <td className="text-center">
                  <input
                    type="checkbox"
                    disabled={invalid}
                    checked={included[i] && !invalid}
                    onChange={() => onToggle(i)}
                    className="size-3.5 accent-[var(--color-primary)]"
                  />
                </td>
                <td className="py-1.5 pr-2 whitespace-nowrap">
                  {r.date ?? (
                    <span className="text-danger">
                      <Trans>Invalid date</Trans>
                    </span>
                  )}
                  {duplicates.has(i) && (
                    <span className="ml-1.5 rounded bg-underfunded-bg px-1 text-[10px] font-semibold text-underfunded-ink">
                      <Trans>Duplicate</Trans>
                    </span>
                  )}
                </td>
                <td className="max-w-48 truncate pr-2">{r.payee_name}</td>
                <td className="max-w-48 truncate pr-2">{r.notes}</td>
                <td className="pr-3 text-right tabular-nums">
                  {r.amount == null ? (
                    <span className="text-danger">?</span>
                  ) : (
                    formatMoney(r.amount)
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
