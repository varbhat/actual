import { Trans, useTranslation } from 'react-i18next';

import type { MonteCarloAllocationPreset } from '@actual-app/core/types/models';

import { CentsField } from './fields/CentsField';
import { CheckBox } from './fields/CheckBox';
import { NumberField } from './fields/NumberField';
import { SelectBox } from './fields/SelectBox';
import { allocationOptions } from './labels';
import {
  ALLOCATION_PRESETS,
  MAX_ANNUAL_FEE_RATE,
} from './monteCarloSimulation';
import type { MonteCarloInvestmentFields } from './monteCarloSimulation';

/** Allocation (preset, custom mix or hand-typed return/volatility) and fees. */
export function InvestmentFields({
  value,
  onChange,
}: {
  value: MonteCarloInvestmentFields;
  onChange: (patch: Partial<MonteCarloInvestmentFields>) => void;
}) {
  const { t } = useTranslation();
  const preset = value.allocationPreset;
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <SelectBox
        className="sm:col-span-2"
        label={t('Allocation')}
        value={preset}
        options={allocationOptions(t)}
        onChange={(p: MonteCarloAllocationPreset) =>
          onChange(
            p === 'custom' || p === 'custom-mix'
              ? { allocationPreset: p }
              : {
                  allocationPreset: p,
                  expectedReturnMean: ALLOCATION_PRESETS[p].mean,
                  returnStdDev: ALLOCATION_PRESETS[p].stdDev,
                },
          )
        }
      />
      {preset === 'custom' && (
        <>
          <NumberField
            label={t('Expected return (%)')}
            scale={100}
            min={-50}
            max={50}
            value={value.expectedReturnMean}
            onChange={v => onChange({ expectedReturnMean: v ?? 0 })}
          />
          <NumberField
            label={t('Volatility (std dev %)')}
            scale={100}
            min={0}
            max={100}
            value={value.returnStdDev}
            onChange={v => onChange({ returnStdDev: v ?? 0 })}
          />
        </>
      )}
      {preset === 'custom-mix' && (
        <div className="grid grid-cols-3 gap-2 sm:col-span-2">
          <NumberField
            label={t('Stocks (%)')}
            scale={100}
            min={0}
            max={100}
            value={value.allocationStocks}
            onChange={v => onChange({ allocationStocks: v ?? 0 })}
          />
          <NumberField
            label={t('Bonds (%)')}
            scale={100}
            min={0}
            max={100}
            value={value.allocationBonds}
            onChange={v => onChange({ allocationBonds: v ?? 0 })}
          />
          <NumberField
            label={t('Cash (%)')}
            scale={100}
            min={0}
            max={100}
            value={value.allocationCash}
            onChange={v => onChange({ allocationCash: v ?? 0 })}
          />
        </div>
      )}
      <NumberField
        label={t('Fee (% of balance)')}
        scale={100}
        min={0}
        max={MAX_ANNUAL_FEE_RATE * 100}
        value={value.annualFeeRate}
        onChange={v => onChange({ annualFeeRate: v ?? 0 })}
      />
      <CentsField
        label={t('Fixed yearly fee')}
        value={value.annualFeeFixed}
        onChange={annualFeeFixed => onChange({ annualFeeFixed })}
      />
      {value.annualFeeFixed > 0 && (
        <div className="flex items-end pb-1.5">
          <CheckBox
            checked={value.feeAdjustsWithInflation}
            onChange={feeAdjustsWithInflation =>
              onChange({ feeAdjustsWithInflation })
            }
          >
            <Trans>Adjust by inflation</Trans>
          </CheckBox>
        </div>
      )}
    </div>
  );
}
