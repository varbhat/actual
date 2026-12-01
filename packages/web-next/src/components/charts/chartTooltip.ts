import type { ChartPoint } from '@tanstack/charts';
import { tooltip } from '@tanstack/charts/tooltip';

import { formatMoney } from '#lib/format';

import { tickMoney } from './palette';

type Datum = { series?: string; value?: number };

/**
 * Tooltip listing every series at the focused x: the x label as the title,
 * one row per series with its color and full amount. Values use the budget's
 * currency (or the chart's own format for non-money charts), and the box is
 * blurred in privacy mode.
 */
export function chartTooltip({
  tickFormat,
  lineLabel,
}: {
  tickFormat: (value: number) => string;
  /** Name of a series-less line mark (e.g. "Net worth"). */
  lineLabel?: string;
}) {
  // Axis ticks are compact; tooltips show the exact amount.
  const format = tickFormat === tickMoney ? formatMoney : tickFormat;
  return {
    use: tooltip,
    className: 'privacy-blur',
    content: (points: readonly ChartPoint[]) => {
      const first = points[0];
      return {
        title: first ? String(first.xValue) : '',
        rows: points.map(p => {
          const d = p.datum as Datum;
          return {
            label: d.series ?? lineLabel ?? '',
            value: format(d.value ?? Number(p.yValue)),
            color: p.color,
          };
        }),
      };
    },
  };
}
