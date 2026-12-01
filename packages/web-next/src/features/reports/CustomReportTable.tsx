import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CustomReportEntity } from '@actual-app/core/types/models';

import { numberTone, toneClass } from '#features/reports/numberTone';
import { formatMoney } from '#lib/format';

import type { Period } from './periods';
import type { ReportRow } from './reportRows';

/** Custom report table graph; cells open their transactions. */
export function CustomReportTable({
  report,
  rows,
  periods,
  onDrill,
}: {
  report: CustomReportEntity;
  rows: ReportRow[];
  periods: Period[];
  onDrill?: (row?: ReportRow, periodKey?: string) => void;
}) {
  const { t } = useTranslation();
  const total = rows.reduce((s, r) => s + r.total, 0);
  const time = report.mode === 'time';
  const splitLabels: Record<string, string> = {
    Category: t('Category'),
    Group: t('Group'),
    Payee: t('Payee'),
    Account: t('Account'),
    Tag: t('Tag'),
  };
  const cell = (
    value: number,
    drill: (() => void) | undefined,
    className = '',
    key?: string | number,
  ): ReactNode => (
    <td
      key={key}
      className={`px-3 py-1.5 text-right tabular-nums ${className}`}
    >
      {drill && value !== 0 ? (
        <button
          type="button"
          onClick={drill}
          className="privacy-blur hover:text-primary hover:underline"
        >
          {formatMoney(value)}
        </button>
      ) : (
        <span className="privacy-blur">{formatMoney(value)}</span>
      )}
    </td>
  );
  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-line text-[11px] tracking-[0.06em] text-ink-muted uppercase">
            <th className="px-3 py-2 text-left font-semibold">
              {splitLabels[report.groupBy] ?? report.groupBy}
            </th>
            {time &&
              periods.map(p => (
                <th
                  key={p.key}
                  className="px-3 py-2 text-right font-semibold whitespace-nowrap"
                >
                  {p.label}
                </th>
              ))}
            <th className="bg-band px-3 py-2 text-right font-semibold">
              <Trans>Total</Trans>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.key} className="border-b border-line">
              <td className="px-3 py-1.5">{r.name}</td>
              {time &&
                r.byMonth.map((v, i) =>
                  cell(
                    v,
                    onDrill ? () => onDrill(r, periods[i]?.key) : undefined,
                    '',
                    i,
                  ),
                )}
              {cell(
                r.total,
                onDrill ? () => onDrill(r) : undefined,
                'bg-band font-semibold',
              )}
            </tr>
          ))}
          <tr className="font-bold">
            <td className="px-3 py-2">
              <Trans>Total</Trans>
            </td>
            {/* Desktop colours the totals row by sign. */}
            {time &&
              periods.map((p, i) => {
                const sum = rows.reduce((s, r) => s + r.byMonth[i], 0);
                return cell(
                  sum,
                  onDrill ? () => onDrill(undefined, p.key) : undefined,
                  toneClass(numberTone(sum)),
                  p.key,
                );
              })}
            {cell(
              total,
              onDrill ? () => onDrill() : undefined,
              `bg-band ${toneClass(numberTone(total))}`,
            )}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
