import { useState } from 'react';
import { Trans } from 'react-i18next';

import type { ForecastContributor } from '@actual-app/core/shared/forecast-contributors';

import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

/** Scheduled inflows or outflows behind a forecast (top five, expandable). */
export function ForecastContributorsTable({
  contributors,
  direction,
  onEditSchedule,
}: {
  contributors: ForecastContributor[];
  direction: 'inflow' | 'outflow';
  onEditSchedule: (id: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? contributors : contributors.slice(0, 5);
  const remaining = contributors.slice(visible.length);
  const sum = (list: ForecastContributor[]) =>
    list.reduce((s, c) => s + c.amount, 0);
  const amount = (value: number) => (
    <span
      className={cn(
        'privacy-blur tabular-nums',
        value < 0 ? 'text-danger' : value > 0 && 'text-success',
      )}
    >
      {formatMoney(value)}
    </span>
  );
  return (
    <div className="min-w-0 flex-[1_1_360px]">
      <table className="w-full text-left text-[13px]">
        <caption className="mb-2 text-left font-semibold">
          {direction === 'inflow' ? (
            <Trans>Scheduled inflows</Trans>
          ) : (
            <Trans>Scheduled outflows</Trans>
          )}
        </caption>
        <thead>
          <tr className="text-[12px] text-ink-muted">
            <th scope="col" className="py-1 font-normal">
              <Trans>Schedule</Trans>
            </th>
            <th scope="col" className="px-2 py-1 text-right font-normal">
              <Trans>Occurrences</Trans>
            </th>
            <th scope="col" className="py-1 text-right font-normal">
              <Trans>Net amount</Trans>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map(c => (
            <tr key={c.scheduleId} className="border-t border-line">
              <td className="py-1.5 [overflow-wrap:anywhere]">
                <button
                  type="button"
                  onClick={() => onEditSchedule(c.scheduleId)}
                  className="text-left font-medium underline underline-offset-2 hover:text-primary"
                >
                  <span className="privacy-blur">
                    {c.scheduleName || <Trans>Unnamed schedule</Trans>}
                  </span>
                </button>
                {c.isAccountless && (
                  <div className="text-[12px] text-ink-muted">
                    <Trans>No account assigned</Trans>
                  </div>
                )}
                {c.isTransfer && (
                  <div className="text-[12px] text-ink-muted">
                    <Trans>Transfer</Trans>
                  </div>
                )}
              </td>
              <td className="px-2 py-1.5 text-right tabular-nums">{c.count}</td>
              <td className="py-1.5 text-right">{amount(c.amount)}</td>
            </tr>
          ))}
          {remaining.length > 0 && (
            <tr className="border-t border-line text-ink-muted">
              <td className="py-2">
                <Trans count={remaining.length}>
                  Other {{ count: remaining.length }} schedules
                </Trans>
              </td>
              <td className="px-2 py-2 text-right tabular-nums">
                {remaining.reduce((s, c) => s + c.count, 0)}
              </td>
              <td className="py-2 text-right">{amount(sum(remaining))}</td>
            </tr>
          )}
          {contributors.length === 0 && (
            <tr>
              <td colSpan={3} className="py-3 text-ink-muted">
                <Trans>No scheduled contributions in this direction.</Trans>
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr className="border-t border-line font-semibold">
            <th scope="row" colSpan={2} className="py-2 text-left">
              <Trans>Total</Trans>
            </th>
            <td className="text-right">{amount(sum(contributors))}</td>
          </tr>
        </tfoot>
      </table>
      {contributors.length > 5 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
          className="mt-1 text-[13px] font-semibold text-primary hover:underline"
        >
          {showAll ? <Trans>Show top five</Trans> : <Trans>Show all</Trans>}
        </button>
      )}
    </div>
  );
}
