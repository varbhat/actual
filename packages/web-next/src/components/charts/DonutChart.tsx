import { useMemo } from 'react';

import { defineChart } from '@tanstack/charts';
import type { ChartPoint } from '@tanstack/charts';
import { pie, polar, radialArc } from '@tanstack/charts/polar';
import { Chart } from '@tanstack/charts/react';
import { tooltip } from '@tanstack/charts/tooltip';

import { formatMoney } from '#lib/format';

export type Slice = { name: string; value: number; color: string };

/** YNAB Spending Breakdown donut. Values must be positive. */
export function DonutChart({
  slices,
  ariaLabel,
  height = 320,
  centerLabel,
  centerValue,
  onSelect,
  innerSlices,
}: {
  slices: Slice[];
  /** Optional inner ring (e.g. category groups around their categories). */
  innerSlices?: Slice[];
  ariaLabel: string;
  height?: number;
  centerLabel?: string;
  centerValue?: string;
  onSelect?: (name: string) => void;
}) {
  const definition = useMemo(() => {
    const rows = slices.filter(s => s.value > 0);
    const inner = (innerSlices ?? []).filter(s => s.value > 0);
    return defineChart({
      marks: [
        polar({
          inset: 8,
          radiusRatio: 0.92,
          marks: [
            ...(inner.length
              ? [
                  radialArc(pie(inner, { value: 'value' }), {
                    innerRadius: ({ radius }: { radius: number }) =>
                      radius * 0.45,
                    outerRadius: ({ radius }: { radius: number }) =>
                      radius * 0.66,
                    cornerRadius: 3,
                    color: 'name',
                    key: 'name',
                  }),
                ]
              : []),
            radialArc(pie(rows, { value: 'value' }), {
              innerRadius: ({ radius }: { radius: number }) =>
                radius * (inner.length ? 0.7 : 0.62),
              cornerRadius: 3,
              color: 'name',
              key: 'name',
            }),
          ],
          scales: { angle: null, radius: null },
        }),
      ],
      scales: { x: null, y: null },
      color: {
        domain: [...inner, ...rows].map(r => r.name),
        range: [...inner, ...rows].map(r => r.color),
      },
      // Slice name, exact amount and share; blurred in privacy mode.
      tooltip: {
        use: tooltip,
        className: 'privacy-blur',
        content: (points: readonly ChartPoint[]) => {
          const d = points[0]?.datum as
            | {
                name?: string;
                value?: number;
                fraction?: number;
                color?: string;
              }
            | undefined;
          return {
            title: d?.name ?? '',
            color: points[0]?.color,
            rows: d
              ? [
                  {
                    label: `${Math.round((d.fraction ?? 0) * 100)}%`,
                    value: formatMoney(d.value ?? 0),
                  },
                ]
              : [],
          };
        },
      },
    });
  }, [slices, innerSlices]);
  return (
    <div className="relative">
      <Chart
        className="chart-scrub"
        definition={definition}
        height={height}
        ariaLabel={ariaLabel}
        onSelect={p => {
          const name = (p?.datum as { name?: string } | undefined)?.name;
          if (name && onSelect) onSelect(name);
        }}
      />
      {(centerLabel || centerValue) && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-[13px] text-ink-muted">{centerLabel}</div>
            <div className="privacy-blur text-xl font-bold tabular-nums">
              {centerValue}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
