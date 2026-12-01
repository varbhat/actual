import { useMemo } from 'react';

import { areaY, defineChart, dot, lineY } from '@tanstack/charts';
import { focusGroupX } from '@tanstack/charts/focus';
import { Chart } from '@tanstack/charts/react';
import { ruleY } from '@tanstack/charts/rule';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { scalePoint } from '@tanstack/charts/scales/point';

import { chartTooltip } from './chartTooltip';
import { tickMoney } from './palette';

export type SeriesPoint = { x: string; series: string; value: number };

/** One or more lines over a shared ordered x axis. */
export function LineSeriesChart({
  points,
  series,
  colors,
  ariaLabel,
  height = 320,
  tickFormat = tickMoney,
  zeroBased = false,
  area = false,
  onSelectX,
}: {
  points: SeriesPoint[];
  series: string[];
  colors: string[];
  ariaLabel: string;
  height?: number;
  tickFormat?: (v: number) => string;
  /** Always include zero on the y axis (Actual's "Zero-Based"). */
  zeroBased?: boolean;
  /** Fill under each line (custom report Area graph). */
  area?: boolean;
  /** Click on a point: its x value and series. */
  onSelectX?: (x: string, series?: string) => void;
}) {
  const definition = useMemo(() => {
    // A series with a single point draws no line (e.g. the current month on its
    // first day), so show those points as dots.
    const counts = new Map<string, number>();
    for (const p of points) {
      counts.set(p.series, (counts.get(p.series) ?? 0) + 1);
    }
    const singles = points.filter(p => counts.get(p.series) === 1);
    return defineChart({
      marks: [
        ...(zeroBased ? [ruleY([0], { strokeOpacity: 0.3 })] : []),
        ...(area
          ? [
              areaY(points, {
                x: 'x',
                y: 'value',
                color: 'series',
                fillOpacity: 0.25,
              }),
            ]
          : []),
        lineY(points, {
          x: 'x',
          y: 'value',
          color: 'series',
          lineCap: 'round',
        }),
        ...(singles.length
          ? [dot(singles, { x: 'x', y: 'value', color: 'series', r: 3 })]
          : []),
      ],
      scales: {
        x: {
          scale: () => scalePoint<string>().padding(0.1),
          // Daily ranges have many ticks; drop labels that would collide.
          axis: { tickLabels: { thin: { minGap: 12 } } },
        },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: true,
          axis: { ticks: { format: (v: number) => tickFormat(v) } },
        },
      },
      color: { domain: series, range: colors },
      tooltip: chartTooltip({ tickFormat }),
      // Scrubbing anywhere in a column focuses that whole x (all series).
      focus: focusGroupX,
    });
  }, [points, series, colors, tickFormat, zeroBased, area]);
  return (
    <Chart
      className="chart-scrub"
      definition={definition}
      height={height}
      ariaLabel={ariaLabel}
      onSelect={p => {
        const d = p?.datum as { x?: string; series?: string } | undefined;
        if (d?.x != null && onSelectX) onSelectX(d.x, d.series);
      }}
    />
  );
}
