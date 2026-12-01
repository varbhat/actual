import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { defineChart, link, rect, text } from '@tanstack/charts';
import type { ChartPoint } from '@tanstack/charts';
import { sankeyDiagram } from '@tanstack/charts/network/sankey';
import { Chart } from '@tanstack/charts/react';
import { tooltip } from '@tanstack/charts/tooltip';

import { formatMoney } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';

import { chartColors } from './palette';

/** Horizontal bump curve so Sankey links read as ribbons, not arcs. */
const bumpX = {
  line: (points: readonly (readonly [number, number])[]) => {
    const [[x1, y1], [x2, y2]] = [points[0], points[points.length - 1]];
    const mx = (x1 + x2) / 2;
    return `M${x1},${y1}C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
  },
  area: (
    top: readonly (readonly [number, number])[],
    bottom: readonly (readonly [number, number])[],
  ) =>
    `M${[...top, ...[...bottom].reverse()].map(p => p.join(',')).join('L')}Z`,
};

/** Desktop's Sankey data: nodes in display order, links by node index. */
export type SankeyChartData = {
  nodes: Array<{
    key: string;
    name: string;
    percentageLabel?: string;
    color?: string;
  }>;
  links: Array<{
    source: number;
    target: number;
    value: number;
    color?: string;
    tooltipInfo?: Array<{ name: string; value: number }>;
  }>;
};

type Node = {
  id: string;
  name: string;
  percentageLabel?: string;
  color: string;
  hidden: boolean;
};
type Flow = {
  id: string;
  source: string;
  target: string;
  /** Layout value: non-positive flows keep their place but take no space. */
  value: number;
  amount: number;
  color: string;
  hidden: boolean;
  sourceName: string;
  targetName: string;
  tooltipInfo: Array<{ name: string; value: number }>;
};

// Alignment-only nodes and non-positive flows still shape the columns (like
// desktop's recharts Sankey) as zero-valued links that are never drawn.
const HIDDEN_SUFFIX = '__HIDDEN';

/**
 * The layout rejects cycles (desktop lays them out by strongly connected
 * component); drop the edges that close one, keeping the rest in order.
 */
function dropBackEdges(flows: Flow[]): Flow[] {
  const children = new Map<string, Flow[]>();
  for (const f of flows) {
    children.set(f.source, [...(children.get(f.source) ?? []), f]);
  }
  const state = new Map<string, 'active' | 'done'>();
  const dropped = new Set<Flow>();
  const visit = (key: string) => {
    state.set(key, 'active');
    for (const f of children.get(key) ?? []) {
      const s = state.get(f.target);
      if (s === 'active') dropped.add(f);
      else if (!s) visit(f.target);
    }
    state.set(key, 'done');
  };
  for (const f of flows) if (!state.has(f.source)) visit(f.source);
  return dropped.size ? flows.filter(f => !dropped.has(f)) : flows;
}

/**
 * Weighted flows (Actual's Sankey report). Hidden nodes only align layers;
 * labels show the amount, or the share of the column with `showPercentages`.
 */
export function SankeyChart({
  data,
  ariaLabel,
  height = 480,
  showPercentages = false,
  showTooltip = true,
}: {
  data: SankeyChartData;
  ariaLabel: string;
  height?: number;
  showPercentages?: boolean;
  showTooltip?: boolean;
}) {
  const { t } = useTranslation();
  const [privacy] = useSyncedPref('isPrivacyEnabled');
  const hideAmounts = privacy === 'true';
  const definition = useMemo(() => {
    const nodes: Node[] = data.nodes.map(n => ({
      id: n.key,
      name: n.name,
      percentageLabel: n.percentageLabel,
      color: n.color ?? chartColors.assets,
      hidden: n.key.endsWith(HIDDEN_SUFFIX),
    }));
    const allFlows: Flow[] = data.links.flatMap((l, i) => {
      const source = nodes[l.source];
      const target = nodes[l.target];
      if (!source || !target || source.id === target.id) return [];
      const hidden = source.hidden || target.hidden || l.value <= 0;
      return [
        {
          id: `${source.id}->${target.id}#${i}`,
          source: source.id,
          target: target.id,
          value: hidden ? 0 : l.value,
          amount: l.value,
          color: l.color ?? chartColors.transfers,
          hidden,
          sourceName: source.name,
          targetName: target.name,
          tooltipInfo: l.tooltipInfo ?? [],
        },
      ];
    });
    const flows = dropBackEdges(allFlows);
    const valueLabel = (node: Node, value: number) =>
      showPercentages && node.percentageLabel
        ? node.percentageLabel
        : hideAmounts
          ? '•••••'
          : formatMoney(Math.round(value));
    return defineChart({
      marks: [
        sankeyDiagram({
          nodes,
          links: flows,
          nodeKey: 'id',
          source: 'source',
          target: 'target',
          value: 'value',
          linkKey: 'id',
          align: 'left',
          // Keep the model's order (desktop sorts nodes itself).
          nodeSort: null,
          nodeWidth: 10,
          nodePadding: height < 320 ? 12 : 24,
          inset: { left: 4, right: 4, top: 10, bottom: 10 },
          marks: ({ nodes: layoutNodes, links: layoutLinks }) => {
            const lastLayer = Math.max(0, ...layoutNodes.map(n => n.layer));
            const shown = layoutNodes.filter(
              n => !n.data.hidden && n.value >= 0.5,
            );
            const atEnd = (n: (typeof shown)[number]) =>
              n.layer === lastLayer && lastLayer > 0;
            const labelX = (n: (typeof shown)[number]) =>
              atEnd(n) ? n.x0 - 6 : n.x1 + 6;
            const mid = (n: (typeof shown)[number]) => (n.y0 + n.y1) / 2;
            return [
              link(
                layoutLinks.filter(l => !l.data.hidden),
                {
                  x1: 'x1',
                  y1: 'y1',
                  x2: 'x2',
                  y2: 'y2',
                  key: 'key',
                  strokeWidth: flow => Math.max(1, flow.width),
                  stroke: flow => flow.data.color,
                  strokeOpacity: 0.45,
                  curve: bumpX,
                  lineCap: 'butt',
                },
              ),
              rect(shown, {
                x1: 'x0',
                x2: 'x1',
                y1: 'y0',
                y2: 'y1',
                key: 'key',
                color: node => node.data.id,
                inset: 0,
              }),
              text(shown, {
                x: labelX,
                y: node => mid(node) - 6,
                text: node => node.data.name,
                key: node => `${node.key}:name`,
                fill: 'currentColor',
                fontSize: 12,
                fontWeight: 600,
                anchor: node => (atEnd(node) ? 'end' : 'start'),
              }),
              text(shown, {
                x: labelX,
                y: node => mid(node) + 8,
                text: node => valueLabel(node.data, node.value),
                key: node => `${node.key}:value`,
                fill: 'currentColor',
                fontSize: 11,
                anchor: node => (atEnd(node) ? 'end' : 'start'),
              }),
            ] as const;
          },
        }),
      ],
      scales: { x: null, y: null },
      color: {
        domain: nodes.map(n => n.id),
        range: nodes.map(n => n.color),
      },
      guides: false,
      margin: 0,
      ...(showTooltip
        ? {
            // Flow or node name, exact amount, and what an "Other" holds.
            tooltip: {
              use: tooltip,
              className: 'privacy-blur',
              content: (points: readonly ChartPoint[]) => {
                const d = points[0]?.datum as
                  | {
                      data?: Partial<Flow> & Partial<Node>;
                      value?: number;
                    }
                  | undefined;
                const row = d?.data;
                if (!row) return { title: '', rows: [] };
                if (row.sourceName !== undefined) {
                  return {
                    title: `${row.sourceName} → ${row.targetName}`,
                    rows: [
                      {
                        label: t('Amount'),
                        value: formatMoney(row.amount ?? 0),
                        color: row.color,
                      },
                      ...(row.tooltipInfo ?? []).map(info => ({
                        label: info.name,
                        value: formatMoney(info.value),
                      })),
                    ],
                  };
                }
                return {
                  title: row.name ?? '',
                  rows: [
                    {
                      label: t('Amount'),
                      value: formatMoney(Math.round(d?.value ?? 0)),
                      color: row.color,
                    },
                    ...(row.percentageLabel
                      ? [{ label: t('Share'), value: row.percentageLabel }]
                      : []),
                  ],
                };
              },
            },
          }
        : {}),
    });
  }, [data, height, showPercentages, hideAmounts, showTooltip, t]);
  // The layout needs at least one positive flow.
  if (!data.links.some(l => l.value > 0)) return null;
  return (
    <Chart
      className="chart-scrub"
      definition={definition}
      height={height}
      ariaLabel={ariaLabel}
    />
  );
}
