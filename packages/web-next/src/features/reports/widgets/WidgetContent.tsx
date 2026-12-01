import { Trans } from 'react-i18next';

import { MonteCarloCard } from '#features/montecarlo/MonteCarloCard';
import { useCustomReports } from '#features/reports/dashboard';
import type { Widget } from '#features/reports/dashboard';

import { AgeOfMoneyCard } from './AgeOfMoneyCard';
import { BalanceForecastCard } from './BalanceForecastCard';
import { BudgetAnalysisCard } from './BudgetAnalysisCard';
import { CalendarCard } from './CalendarCard';
import { CashFlowCard } from './CashFlowCard';
import { CrossoverCard } from './CrossoverCard';
import { CustomReportCard } from './CustomReportCard';
import { FormulaCard } from './FormulaCard';
import { MarkdownCard } from './MarkdownCard';
import { NetWorthCard } from './NetWorthCard';
import { SankeyCard } from './SankeyCard';
import { SpendingCard } from './SpendingCard';
import { SummaryCard } from './SummaryCard';

/** Content of one dashboard card, by widget type. */
export function WidgetContent({
  widget,
  height,
}: {
  widget: Widget;
  height: number;
}) {
  const { data: reports } = useCustomReports();
  switch (widget.type) {
    case 'net-worth-card':
      return <NetWorthCard meta={widget.meta} height={height} />;
    case 'cash-flow-card':
      return <CashFlowCard meta={widget.meta} height={height} />;
    case 'spending-card':
      return <SpendingCard meta={widget.meta} height={height} />;
    case 'summary-card':
      return <SummaryCard meta={widget.meta} />;
    case 'calendar-card':
      return <CalendarCard meta={widget.meta} />;
    case 'markdown-card':
      return <MarkdownCard meta={widget.meta} />;
    case 'age-of-money-card':
      return <AgeOfMoneyCard meta={widget.meta} height={height} />;
    case 'crossover-card':
      return <CrossoverCard meta={widget.meta} />;
    case 'balance-forecast-card':
      return <BalanceForecastCard meta={widget.meta} height={height} />;
    case 'budget-analysis-card':
      return <BudgetAnalysisCard meta={widget.meta} height={height} />;
    case 'monte-carlo-card':
      return <MonteCarloCard meta={widget.meta} height={height} />;
    case 'formula-card':
      return <FormulaCard meta={widget.meta} />;
    case 'sankey-card':
      return <SankeyCard meta={widget.meta} height={height} />;
    case 'custom-report':
      return (
        <CustomReportCard
          report={reports?.find(r => r.id === widget.meta.id)}
          height={height}
        />
      );
    default:
      return (
        <p className="py-6 text-center text-[13px] text-ink-muted">
          <Trans>This widget is not available in this version yet.</Trans>
        </p>
      );
  }
}
