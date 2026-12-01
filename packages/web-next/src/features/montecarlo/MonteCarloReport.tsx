import { useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { MonteCarloWidget } from '@actual-app/core/types/models';

import { cn } from '#components/ui/cn';
import { Card } from '#features/reports/Card';
import { ReportShell } from '#features/reports/ReportShell';
import { useWidgetState } from '#features/reports/useWidgetState';

import { CashflowChart } from './CashflowChart';
import { DepletionHistogram } from './DepletionHistogram';
import { FanChart } from './FanChart';
import { CheckBox } from './fields/CheckBox';
import { FlowsSection } from './FlowsSection';
import { mcMoney } from './mcMoney';
import { HISTORICAL_ANNUAL_RETURNS } from './monteCarloHistoricalReturns';
import { monteCarloConfigFromMeta } from './monteCarloSimulation';
import type { MonteCarloConfig } from './monteCarloSimulation';
import { PlanSection } from './PlanSection';
import { PotBalancesChart } from './PotBalancesChart';
import { PotsSection } from './PotsSection';
import { RunDetailTable } from './RunDetailTable';
import { RunsTable } from './RunsTable';
import { SegmentTabs } from './SegmentTabs';
import { SpendingSection } from './SpendingSection';
import { TaxSection } from './TaxSection';
import {
  useMonteCarloSimulation,
  useRunDetail,
} from './useMonteCarloSimulation';

type Meta = NonNullable<MonteCarloWidget['meta']>;
type ConfigTab = 'plan' | 'pots' | 'spending' | 'flows' | 'tax';
type ResultsTab = 'chart' | 'cashflow' | 'pots' | 'runs';

/** Actual's Monte Carlo retirement analysis (flag `monteCarloReport`). */
export function MonteCarloReport({ widgetId }: { widgetId?: string }) {
  const { t } = useTranslation();
  const { meta, update, save, dirty } = useWidgetState<Meta>(widgetId, {});
  const config = useMemo(() => monteCarloConfigFromMeta(meta), [meta]);
  const change = (patch: Partial<MonteCarloConfig>) =>
    update(patch as Partial<Meta>);
  const [todaysMoney, setTodaysMoney] = useState(true);
  const [configTab, setConfigTab] = useState<ConfigTab>('plan');
  const [resultsTab, setResultsTab] = useState<ResultsTab>('chart');
  const [scenario, setScenario] = useState(0.5);
  const [selectedRun, setSelectedRun] = useState<{
    config: MonteCarloConfig;
    index: number;
  } | null>(null);
  const { simulation, resolvedConfig } = useMonteCarloSimulation(
    config,
    todaysMoney,
  );
  // A picked run belongs to the config it was picked under.
  const runIndex = selectedRun?.config === config ? selectedRun.index : null;
  const scenarioRun =
    simulation && (resultsTab === 'cashflow' || resultsTab === 'pots')
      ? simulation.ranked[
          Math.round(scenario * (simulation.result.simulationCount - 1))
        ]
      : null;
  const detail = useRunDetail(
    simulation,
    resultsTab === 'cashflow' || resultsTab === 'pots' ? scenarioRun : runIndex,
  );
  const result = simulation?.result;
  const startAge = config.currentAge;
  const failed = result
    ? result.depletionHistogram.reduce((s, d) => s + d.count, 0)
    : 0;
  const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;
  const firstYear = HISTORICAL_ANNUAL_RETURNS[0]?.year;
  const lastYear = HISTORICAL_ANNUAL_RETURNS.at(-1)?.year;
  return (
    <ReportShell
      title={meta.name || t('Monte Carlo analysis')}
      onSaveWidget={save}
      dirty={dirty}
      actions={
        <CheckBox checked={todaysMoney} onChange={setTodaysMoney}>
          <Trans>Show values in today's money</Trans>
        </CheckBox>
      }
    >
      <Card>
        {!result ? (
          <div className="h-40 animate-pulse rounded-lg bg-surface" />
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <div>
                <div className="text-[12px] font-semibold text-ink-muted">
                  <Trans>Success rate</Trans>
                </div>
                <div
                  className={cn(
                    'text-2xl font-bold tabular-nums',
                    result.successRate >= 0.75
                      ? 'text-success'
                      : result.successRate >= 0.5
                        ? 'text-warning'
                        : 'text-danger',
                  )}
                >
                  {pct(result.successRate)}
                </div>
              </div>
              <div>
                <div className="text-[12px] font-semibold text-ink-muted">
                  <Trans>Median ending balance</Trans>
                </div>
                <div className="privacy-blur text-xl font-bold tabular-nums">
                  <span className="privacy-blur">
                    {mcMoney(result.medianEndingBalance)}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[12px] font-semibold text-ink-muted">
                  <Trans>Median total withdrawn</Trans>
                </div>
                <div className="privacy-blur text-xl font-bold tabular-nums">
                  <span className="privacy-blur">
                    {mcMoney(result.medianTotalWithdrawn)}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[12px] font-semibold text-ink-muted">
                  <Trans>Chance of running out of money</Trans>
                </div>
                <div className="text-xl font-bold tabular-nums">
                  {pct(1 - result.successRate)}
                </div>
              </div>
              {result.medianDepletionYear != null && (
                <div>
                  <div className="text-[12px] font-semibold text-ink-muted">
                    <Trans>Typical failure runs out at</Trans>
                  </div>
                  <div className="text-xl font-bold">
                    {t('Age {{age}}', {
                      age: startAge + result.medianDepletionYear - 1,
                    })}
                  </div>
                </div>
              )}
            </div>
            <SegmentTabs
              label={t('Results')}
              value={resultsTab}
              onChange={setResultsTab}
              options={[
                ['chart', t('Portfolio performance')],
                ['cashflow', t('Cashflow')],
                ['pots', t('Pot balances')],
                ['runs', t('Simulation runs')],
              ]}
            />
            {resultsTab === 'chart' && (
              <FanChart result={result} startAge={startAge} />
            )}
            {(resultsTab === 'cashflow' || resultsTab === 'pots') && (
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[13px]">
                  <span className="text-ink-muted">
                    <Trans>Scenario</Trans>
                  </span>
                  <select
                    value={scenario}
                    onChange={e => setScenario(Number(e.target.value))}
                    className="h-8 rounded-lg border border-line-strong bg-canvas px-2"
                  >
                    <option value={0}>
                      <Trans>Single worst run</Trans>
                    </option>
                    <option value={0.05}>
                      {t('Worst-case scenario (5th percentile)')}
                    </option>
                    <option value={0.3}>
                      {t('Pessimistic scenario (30th percentile)')}
                    </option>
                    <option value={0.5}>
                      {t('Median scenario (50th percentile)')}
                    </option>
                    <option value={0.7}>
                      {t('Optimistic scenario (70th percentile)')}
                    </option>
                  </select>
                </label>
                {detail && resultsTab === 'cashflow' && (
                  <CashflowChart rows={detail} startAge={startAge} />
                )}
                {detail && resultsTab === 'pots' && (
                  <PotBalancesChart
                    rows={detail}
                    pots={resolvedConfig.pots}
                    startAge={startAge}
                  />
                )}
              </div>
            )}
            {resultsTab === 'runs' && simulation && (
              <div className="space-y-3">
                <RunsTable
                  result={result}
                  ranked={simulation.ranked}
                  startAge={startAge}
                  selected={runIndex}
                  onSelect={index => setSelectedRun({ config, index })}
                />
                {detail && runIndex != null && (
                  <RunDetailTable rows={detail} config={resolvedConfig} />
                )}
              </div>
            )}
          </div>
        )}
      </Card>
      {result && (
        <Card>
          <h2 className="mb-2 text-[15px] font-bold">
            <Trans>When did the pot run out?</Trans>
          </h2>
          {failed > 0 ? (
            <div className="space-y-2 text-[13px] text-ink-muted">
              <p>
                {t(
                  'Only the {{failedCount}} of {{simulationCount}} scenarios that ran out of money are shown here - the other {{survivedCount}} kept a positive balance for the full horizon.',
                  {
                    failedCount: failed,
                    simulationCount: result.simulationCount,
                    survivedCount: result.simulationCount - failed,
                  },
                )}
              </p>
              <DepletionHistogram result={result} startAge={startAge} />
              <p>
                {t(
                  'Worst case: money ran out at age {{worst}}. Among failures, the typical depletion age was {{median}}; the luckiest failure lasted until age {{best}}.',
                  {
                    worst: startAge + (result.earliestDepletionYear ?? 1) - 1,
                    median: startAge + (result.medianDepletionYear ?? 1) - 1,
                    best: startAge + (result.latestDepletionYear ?? 1) - 1,
                  },
                )}
              </p>
            </div>
          ) : (
            <p className="text-[13px] text-ink-muted">
              <Trans>
                The pot survived the full time horizon in every simulated
                scenario.
              </Trans>
            </p>
          )}
        </Card>
      )}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold">
            <Trans>Configuration</Trans>
          </h2>
          <SegmentTabs
            label={t('Configuration')}
            value={configTab}
            onChange={setConfigTab}
            options={[
              ['plan', t('Plan details')],
              ['pots', t('Investment pots')],
              ['spending', t('Spending')],
              ['flows', t('Income & contributions')],
              ['tax', t('Tax')],
            ]}
          />
        </div>
        {configTab === 'plan' && (
          <PlanSection config={config} onChange={change} />
        )}
        {configTab === 'pots' && (
          <PotsSection config={config} onChange={change} />
        )}
        {configTab === 'spending' && (
          <SpendingSection config={config} onChange={change} />
        )}
        {configTab === 'flows' && (
          <div className="space-y-6">
            <FlowsSection config={config} onChange={change} />
          </div>
        )}
        {configTab === 'tax' && (
          <TaxSection config={config} onChange={change} />
        )}
      </Card>
      <Card>
        <h2 className="mb-2 text-[15px] font-bold">
          <Trans>How does this simulation work?</Trans>
        </h2>
        <div className="space-y-2 text-[13px] text-ink-muted">
          <p>
            <Trans>
              Each scenario replays your retirement with a different sequence of
              yearly investment returns. Every year, any income arrives and any
              contributions are paid in at the start - some of them out of that
              income; the income then pays for the year's spending first and the
              withdrawal covers the rest; anything left unspent is saved into
              the Surplus cash pot for later years when the plan keeps one, and
              otherwise leaves the plan; and then each pot grows or shrinks with
              that year's return. Pots with an access age stay invested but
              can't fund withdrawals until you reach it - if the accessible pots
              can't cover what a year's spending still needs, the plan counts as
              having run out, even if locked pots still hold money. The chart's
              lines show percentiles across all scenarios.
            </Trans>
          </p>
          <p>
            {config.returnModel === 'normal' ? (
              <Trans>
                Keep in mind this is a simplified model: returns are drawn
                independently each year from a normal distribution, which
                ignores sequence-of-returns clustering and fat tails, and fees
                and taxes are modeled only as accurately as the rates you enter.
                Treat the results as a rough guide, not a guarantee.
              </Trans>
            ) : (
              <Trans>
                Returns come from actual US market years ({{ firstYear }}–
                {{ lastYear }}, S&P 500 / 10-year Treasuries / T-bills,
                Damodaran data), each bringing its own actual US inflation. Fees
                and taxes are only as accurate as the rates you enter, and US
                history may be optimistic for globally diversified portfolios.
              </Trans>
            )}
          </p>
        </div>
      </Card>
    </ReportShell>
  );
}
