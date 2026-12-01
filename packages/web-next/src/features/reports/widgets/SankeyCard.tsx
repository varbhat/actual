import { useTranslation } from 'react-i18next';

import type { SankeyWidget } from '@actual-app/core/types/models';

import { SankeyChart } from '#components/charts/SankeyChart';
import {
  buildSankeyData,
  normalizeLayerRange,
  topNNodes,
} from '#features/reports/sankeyGraph';
import { useRange } from '#features/reports/useReportData';
import { useSankeyGraph } from '#features/reports/useSankey';
import { useCategories } from '#lib/data';

export function SankeyCard({
  meta,
  height,
}: {
  meta: SankeyWidget['meta'];
  height: number;
}) {
  const { t } = useTranslation();
  const { data: cats } = useCategories();
  const range = useRange(meta?.timeFrame, 1);
  const mode = meta?.mode ?? 'spent';
  const chartHeight = Math.max(140, height - 10);
  const layers = normalizeLayerRange(mode, {
    from: meta?.layerFrom,
    to: meta?.layerTo,
  });
  const { data: baseGraph } = useSankeyGraph(range, meta ?? {}, {
    mode,
    groupAccounts: meta?.groupAccounts ?? false,
    showTransfers: meta?.showTransfers ?? false,
  });
  if (!baseGraph) return null;
  // Like desktop, the card shows as many nodes per layer as fit its height.
  const data = buildSankeyData(
    baseGraph,
    Math.min(meta?.topNcategories ?? 15, topNNodes(chartHeight)),
    cats?.grouped ?? [],
    meta?.categorySort ?? 'per-group',
    layers.from,
    layers.to,
  );
  return (
    <SankeyChart
      data={data}
      ariaLabel={t('Sankey')}
      height={chartHeight}
      showPercentages={meta?.showPercentages ?? false}
    />
  );
}
