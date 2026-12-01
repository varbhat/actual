import { Trans, useTranslation } from 'react-i18next';

import { Plus, Trash2 } from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { CentsField } from './fields/CentsField';
import { NumberField } from './fields/NumberField';
import { SelectBox } from './fields/SelectBox';
import { taxModelOptions } from './labels';
import {
  createMonteCarloTaxBand,
  MAX_TAX_BAND_RATE,
} from './monteCarloSimulation';
import type { MonteCarloConfig } from './monteCarloSimulation';
import type { Patch } from './PlanSection';

export function TaxSection({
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
        <Trans>Tax</Trans>
      </h3>
      <SelectBox
        className="max-w-xs"
        label={t('Tax model')}
        value={config.taxModel}
        options={taxModelOptions(t)}
        onChange={taxModel => onChange({ taxModel })}
      />
      {config.taxModel === 'bands' && (
        <div className="space-y-2">
          {config.taxBands.map(band => (
            <div
              key={band.id}
              className="grid max-w-md items-end gap-3 grid-cols-[1fr_120px_auto]"
            >
              <CentsField
                label={t('Taxable income from')}
                value={band.from}
                onChange={from =>
                  onChange({
                    taxBands: config.taxBands.map(b =>
                      b.id === band.id ? { ...b, from } : b,
                    ),
                  })
                }
              />
              <NumberField
                label={t('Taxed at (%)')}
                scale={100}
                min={0}
                max={MAX_TAX_BAND_RATE * 100}
                value={band.rate}
                onChange={v =>
                  onChange({
                    taxBands: config.taxBands.map(b =>
                      b.id === band.id ? { ...b, rate: v ?? 0 } : b,
                    ),
                  })
                }
              />
              <button
                type="button"
                aria-label={t('Remove band')}
                disabled={config.taxBands.length <= 1}
                onClick={() =>
                  onChange({
                    taxBands: config.taxBands.filter(b => b.id !== band.id),
                  })
                }
                className="mb-1 rounded p-1 text-ink-muted hover:text-danger disabled:opacity-30"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                taxBands: [
                  ...config.taxBands,
                  createMonteCarloTaxBand(
                    uuid(),
                    (config.taxBands.at(-1)?.from ?? 0) + 5_000_000,
                  ),
                ],
              })
            }
            className="flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline"
          >
            <Plus className="size-3.5" />
            <Trans>Add band</Trans>
          </button>
        </div>
      )}
    </section>
  );
}
