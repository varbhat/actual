import { useTranslation } from 'react-i18next';

import { NumberField } from './fields/NumberField';
import type { MonteCarloWithdrawalRuleConfig } from './monteCarloSimulation';

/** Parameters of the selected dynamic withdrawal rule (desktop's labels). */
export function WithdrawalRuleFields({
  rule,
  onChange,
}: {
  rule: MonteCarloWithdrawalRuleConfig;
  onChange: (patch: Partial<MonteCarloWithdrawalRuleConfig>) => void;
}) {
  const { t } = useTranslation();
  const pct = (
    label: string,
    key: keyof MonteCarloWithdrawalRuleConfig,
    max = 100,
  ) => (
    <NumberField
      key={key}
      label={label}
      scale={100}
      min={0}
      max={max}
      value={rule[key] as number}
      onChange={v => onChange({ [key]: v ?? 0 })}
    />
  );
  switch (rule.type) {
    case 'guardrails':
      return (
        <div className="grid gap-3 sm:grid-cols-4">
          {pct(t('Prosperity trigger (%)'), 'prosperityTriggerPct')}
          {pct(t('Prosperity raise (%)'), 'prosperityIncreasePct')}
          {pct(t('Capital preservation trigger (%)'), 'preservationTriggerPct')}
          {pct(t('Capital preservation cut (%)'), 'preservationCutPct')}
        </div>
      );
    case 'ratcheting':
      return (
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField
            label={t('Balance threshold multiple')}
            min={1}
            max={10}
            value={rule.balanceThresholdMultiple}
            onChange={v => onChange({ balanceThresholdMultiple: v ?? 1 })}
          />
          <NumberField
            label={t('Years in a row')}
            integer
            min={1}
            max={30}
            value={rule.consecutiveYears}
            onChange={v => onChange({ consecutiveYears: v ?? 1 })}
          />
          {pct(t('Ratchet raise (%)'), 'ratchetIncreasePct')}
        </div>
      );
    case 'floor-ceiling':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {pct(t('Floor below planned amount (%)'), 'floorPct')}
          {pct(t('Ceiling above planned amount (%)'), 'ceilingPct', 500)}
        </div>
      );
    case 'boundaries':
      return (
        <div className="grid gap-3 sm:grid-cols-4">
          {pct(t('Upper withdrawal rate threshold (%)'), 'upperRateThreshold')}
          {pct(t('Cut when above the upper threshold (%)'), 'upperCutPct')}
          {pct(t('Lower withdrawal rate threshold (%)'), 'lowerRateThreshold')}
          {pct(
            t('Raise when below the lower threshold (%)'),
            'lowerIncreasePct',
          )}
        </div>
      );
    default:
      return null;
  }
}
