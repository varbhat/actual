import type {
  MonteCarloAllocationPreset,
  MonteCarloReturnModel,
  MonteCarloTaxModel,
  MonteCarloWithdrawalRuleType,
  MonteCarloWithdrawalStrategy,
} from '@actual-app/core/types/models';
import type { TFunction } from 'i18next';

// Option labels, worded exactly as desktop-client's Monte Carlo report.
export const allocationOptions = (t: TFunction) =>
  [
    ['equity-100', t('100% stocks')],
    ['equity-80', t('80% stocks / 20% bonds')],
    ['equity-60', t('60% stocks / 40% bonds')],
    ['equity-40', t('40% stocks / 60% bonds')],
    ['cash', t('Cash / money market')],
    ['custom-mix', t('Custom mix')],
    ['custom', t('Custom')],
  ] as const satisfies ReadonlyArray<
    readonly [MonteCarloAllocationPreset, string]
  >;

export const strategyOptions = (t: TFunction) =>
  [
    ['proportional', t('Split proportionally across pots')],
    ['sequential', t('Drain pots in order')],
    ['best-performer', t('Spend from the best performer first')],
    ['target-mix', t('Keep pots at their target mix')],
  ] as const satisfies ReadonlyArray<
    readonly [MonteCarloWithdrawalStrategy, string]
  >;

export const returnModelOptions = (t: TFunction) =>
  [
    ['normal', t('Random (normal distribution)')],
    ['historical-bootstrap', t('Historical returns, shuffled')],
    ['historical-block-bootstrap', t('Historical returns, in blocks')],
    ['historical-sequence', t('Historical sequences (replay)')],
  ] as const satisfies ReadonlyArray<readonly [MonteCarloReturnModel, string]>;

export const ruleOptions = (t: TFunction) =>
  [
    ['none', t('None (fixed withdrawals)')],
    ['guardrails', t('Guardrails (Guyton-Klinger)')],
    ['ratcheting', t('Ratcheting (Kitces)')],
    ['floor-ceiling', t('Floor & ceiling (Bengen)')],
    ['boundaries', t('Boundaries')],
  ] as const satisfies ReadonlyArray<
    readonly [MonteCarloWithdrawalRuleType, string]
  >;

export const taxModelOptions = (t: TFunction) =>
  [
    ['flat', t('Flat rate per pot')],
    ['bands', t('Tax bands (progressive)')],
  ] as const satisfies ReadonlyArray<readonly [MonteCarloTaxModel, string]>;
