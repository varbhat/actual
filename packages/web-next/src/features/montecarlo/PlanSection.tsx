import { Trans, useTranslation } from 'react-i18next';

import { CheckBox } from './fields/CheckBox';
import { NumberField } from './fields/NumberField';
import { SelectBox } from './fields/SelectBox';
import { returnModelOptions } from './labels';
import {
  MAX_HISTORICAL_BLOCK_LENGTH,
  MAX_SIMULATION_COUNT,
  MIN_HISTORICAL_BLOCK_LENGTH,
  MIN_SIMULATION_COUNT,
} from './monteCarloSimulation';
import type { MonteCarloConfig } from './monteCarloSimulation';

export type Patch = (patch: Partial<MonteCarloConfig>) => void;

/** Ages, simulation settings and inflation. */
export function PlanSection({
  config,
  onChange,
}: {
  config: MonteCarloConfig;
  onChange: Patch;
}) {
  const { t } = useTranslation();
  return (
    <section className="space-y-3">
      <h3 className="text-[14px] font-bold">
        <Trans>Your plan</Trans>
      </h3>
      <div className="grid gap-3 sm:grid-cols-4">
        <NumberField
          label={t('Your current age')}
          integer
          min={0}
          max={120}
          value={config.currentAge}
          onChange={v => onChange({ currentAge: v ?? config.currentAge })}
        />
        <NumberField
          label={t('Pot must last until age')}
          integer
          min={1}
          max={130}
          value={config.targetAge}
          onChange={v => onChange({ targetAge: v ?? config.targetAge })}
        />
        <NumberField
          label={t('Simulations')}
          integer
          min={MIN_SIMULATION_COUNT}
          max={MAX_SIMULATION_COUNT}
          value={config.simulationCount}
          onChange={v =>
            onChange({ simulationCount: v ?? config.simulationCount })
          }
        />
        <SelectBox
          label={t('Return model')}
          value={config.returnModel}
          options={returnModelOptions(t)}
          onChange={returnModel => onChange({ returnModel })}
        />
        {config.returnModel === 'historical-block-bootstrap' && (
          <NumberField
            label={t('Block length (years)')}
            integer
            min={MIN_HISTORICAL_BLOCK_LENGTH}
            max={MAX_HISTORICAL_BLOCK_LENGTH}
            value={config.historicalBlockLength}
            onChange={v =>
              onChange({
                historicalBlockLength: v ?? config.historicalBlockLength,
              })
            }
          />
        )}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <CheckBox
          checked={config.inflationMean != null}
          onChange={on => onChange({ inflationMean: on ? 0.025 : null })}
        >
          <Trans>Adjust spending with inflation</Trans>
        </CheckBox>
        {config.inflationMean != null && (
          <>
            <NumberField
              className="w-36"
              label={t('Inflation mean (%)')}
              scale={100}
              min={-10}
              max={50}
              value={config.inflationMean}
              onChange={v => onChange({ inflationMean: v ?? 0 })}
            />
            <NumberField
              className="w-36"
              label={t('Inflation std dev (%)')}
              scale={100}
              min={0}
              max={50}
              value={config.inflationStdDev}
              onChange={v => onChange({ inflationStdDev: v ?? 0 })}
            />
          </>
        )}
      </div>
    </section>
  );
}
