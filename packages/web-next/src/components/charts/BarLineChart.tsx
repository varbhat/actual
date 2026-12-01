import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { barY, defineChart, lineY, text } from '@tanstack/charts';
import { focusGroupX } from '@tanstack/charts/focus';
import { Chart } from '@tanstack/charts/react';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';

import { chartTooltip } from './chartTooltip';
import { chartColors, tickMoney } from './palette';

export type BarDatum = { label: string; series: string; value: number };
export type LineDatum = { label: string; value: number };

/** Stacked (diverging) bars per period, optionally with a total line. */
export function BarLineChart({
  bars,
  line,
  series,
  colors,
  ariaLabel,
  height = 320,
  showPoints = true,
  showLabels = false,
  tickFormat = tickMoney,
  onSelectLabel,
  lineLabel,
}: {
  bars: BarDatum[];
  line?: LineDatum[];
  series: string[];
  colors: string[];
  ariaLabel: string;
  height?: number;
  showPoints?: boolean;
  /** Value labels above bars (custom report "Show labels"). */
  showLabels?: boolean;
  /** Axis/label formatting; money by default. */
  tickFormat?: (value: number) => string;
  /** Click on a bar: its x label and series. */
  onSelectLabel?: (label: string, series?: string) => void;
  /** Tooltip name of the line (default "Balance"). */
  lineLabel?: string;
}) {
  const { t } = useTranslation();
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(bars, { x: 'label', y: 'value', color: 'series', inset: 2 }),
          ...(showLabels
            ? [
                text(bars, {
                  x: 'label',
                  y: 'value',
                  text: d => tickFormat(d.value),
                  dy: -6,
                  fontSize: 10,
                  fill: 'currentColor',
                  anchor: 'middle',
                }),
              ]
            : []),
          ...(line
            ? [
                lineY(line, {
                  x: 'label',
                  y: 'value',
                  points: showPoints,
                  stroke: chartColors.line,
                }),
              ]
            : []),
        ],
        scales: {
          x: { scale: () => scaleBand<string>().padding(0.3) },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: { ticks: { format: (v: number) => tickFormat(v) } },
          },
        },
        color: { domain: series, range: colors },
        tooltip: chartTooltip({
          tickFormat,
          lineLabel: lineLabel ?? t('Balance'),
        }),
        // Scrubbing anywhere in a column focuses that whole x (all series).
        focus: focusGroupX,
      }),
    [
      bars,
      line,
      series,
      colors,
      showPoints,
      showLabels,
      tickFormat,
      lineLabel,
      t,
    ],
  );
  return (
    <Chart
      className="chart-scrub"
      definition={definition}
      height={height}
      ariaLabel={ariaLabel}
      onSelect={p => {
        const d = p?.datum as { label?: string; series?: string } | undefined;
        if (d?.label && onSelectLabel) onSelectLabel(d.label, d.series);
      }}
    />
  );
}
