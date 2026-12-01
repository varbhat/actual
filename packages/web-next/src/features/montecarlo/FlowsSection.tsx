import { Trans, useTranslation } from 'react-i18next';

import { Plus, Trash2 } from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import { CentsField } from './fields/CentsField';
import { CheckBox } from './fields/CheckBox';
import { NumberField } from './fields/NumberField';
import { SelectBox } from './fields/SelectBox';
import {
  createMonteCarloContribution,
  createMonteCarloIncomeStream,
  createMonteCarloLumpSum,
  getMonteCarloPotLabel,
} from './monteCarloSimulation';
import type { MonteCarloConfig } from './monteCarloSimulation';
import type { Patch } from './PlanSection';

const card = 'space-y-2 rounded-lg border border-line bg-canvas p-3';
const addLink =
  'flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline';

/** Income streams, contributions and lump sums. */
export function FlowsSection({
  config,
  onChange,
}: {
  config: MonteCarloConfig;
  onChange: Patch;
}) {
  const { t } = useTranslation();
  const bands = config.taxModel === 'bands';
  const potOptions = config.pots.map(
    (p, i) => [p.id, getMonteCarloPotLabel(config.pots, i, t)] as const,
  );
  const nameInput = (
    value: string,
    placeholder: string,
    onName: (name: string) => void,
  ) => (
    <input
      aria-label={t('Name')}
      placeholder={placeholder}
      value={value}
      onChange={e => onName(e.target.value)}
      className={cn(inputClass, 'h-8 max-w-64 text-[13px] font-semibold')}
    />
  );
  const remove = (onRemove: () => void) => (
    <button
      type="button"
      aria-label={t('Remove')}
      onClick={onRemove}
      className="ml-auto rounded p-1 text-ink-muted hover:text-danger"
    >
      <Trash2 className="size-4" />
    </button>
  );
  const ages = (
    fromAge: number | null,
    toAge: number | null,
    set: (p: { fromAge?: number | null; toAge?: number | null }) => void,
  ) => (
    <>
      <NumberField
        label={t('From age')}
        integer
        nullable
        min={0}
        max={130}
        placeholder={t('Now')}
        value={fromAge}
        onChange={v => set({ fromAge: v })}
      />
      <NumberField
        label={t('To age')}
        integer
        nullable
        min={0}
        max={130}
        placeholder={t('End of plan')}
        value={toAge}
        onChange={v => set({ toAge: v })}
      />
    </>
  );
  return (
    <>
      <section className="space-y-3">
        <h3 className="text-[14px] font-bold">
          <Trans>Income</Trans>
        </h3>
        {config.incomeStreams.map((s, i) => {
          const set = (patch: Partial<typeof s>) =>
            onChange({
              incomeStreams: config.incomeStreams.map(x =>
                x.id === s.id ? { ...x, ...patch } : x,
              ),
            });
          return (
            <div key={s.id} className={card}>
              <div className="flex items-center gap-2">
                {nameInput(s.name, t('Income {{n}}', { n: i + 1 }), name =>
                  set({ name }),
                )}
                {remove(() =>
                  onChange({
                    incomeStreams: config.incomeStreams.filter(
                      x => x.id !== s.id,
                    ),
                    contributions: config.contributions.map(c =>
                      c.sourceIncomeStreamId === s.id
                        ? { ...c, sourceIncomeStreamId: null, beforeTax: false }
                        : c,
                    ),
                  }),
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <CentsField
                  label={t('Yearly amount (gross)')}
                  value={s.annualAmount}
                  onChange={annualAmount => set({ annualAmount })}
                />
                {ages(s.fromAge, s.toAge, set)}
                {bands ? (
                  <NumberField
                    label={t('Taxable portion (%)')}
                    scale={100}
                    min={0}
                    max={100}
                    value={s.taxableFraction}
                    onChange={v => set({ taxableFraction: v ?? 0 })}
                  />
                ) : (
                  <NumberField
                    label={t('Taxed at (%)')}
                    scale={100}
                    min={0}
                    max={99}
                    value={s.taxRate}
                    onChange={v => set({ taxRate: v ?? 0 })}
                  />
                )}
              </div>
              <CheckBox
                checked={s.adjustsWithInflation}
                onChange={adjustsWithInflation => set({ adjustsWithInflation })}
              >
                <Trans>Adjust by inflation</Trans>
              </CheckBox>
            </div>
          );
        })}
        <button
          type="button"
          className={addLink}
          onClick={() =>
            onChange({
              incomeStreams: [
                ...config.incomeStreams,
                createMonteCarloIncomeStream(uuid()),
              ],
            })
          }
        >
          <Plus className="size-3.5" />
          <Trans>Add income</Trans>
        </button>
      </section>
      <section className="space-y-3">
        <h3 className="text-[14px] font-bold">
          <Trans>Contributions</Trans>
        </h3>
        {config.contributions.map((c, i) => {
          const set = (patch: Partial<typeof c>) =>
            onChange({
              contributions: config.contributions.map(x =>
                x.id === c.id ? { ...x, ...patch } : x,
              ),
            });
          return (
            <div key={c.id} className={card}>
              <div className="flex items-center gap-2">
                {nameInput(
                  c.name,
                  t('Contribution {{n}}', { n: i + 1 }),
                  name => set({ name }),
                )}
                {remove(() =>
                  onChange({
                    contributions: config.contributions.filter(
                      x => x.id !== c.id,
                    ),
                  }),
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <CentsField
                  label={t('Yearly amount')}
                  value={c.annualAmount}
                  onChange={annualAmount => set({ annualAmount })}
                />
                {ages(c.fromAge, c.toAge, set)}
                <SelectBox
                  label={t('Into pot')}
                  value={c.potId}
                  options={potOptions}
                  onChange={potId => set({ potId })}
                />
                <SelectBox
                  label={t('Income from')}
                  value={c.sourceIncomeStreamId ?? ''}
                  options={[
                    ['', t('Outside the plan')] as const,
                    ...config.incomeStreams.map(
                      (s, j) =>
                        [
                          s.id,
                          s.name || t('Income {{n}}', { n: j + 1 }),
                        ] as const,
                    ),
                  ]}
                  onChange={v =>
                    set({
                      sourceIncomeStreamId: v || null,
                      beforeTax: v ? c.beforeTax : false,
                    })
                  }
                />
              </div>
              <div className="flex flex-wrap gap-4">
                <CheckBox
                  checked={c.adjustsWithInflation}
                  onChange={adjustsWithInflation =>
                    set({ adjustsWithInflation })
                  }
                >
                  <Trans>Adjust by inflation</Trans>
                </CheckBox>
                {c.sourceIncomeStreamId && (
                  <CheckBox
                    checked={c.beforeTax}
                    onChange={beforeTax => set({ beforeTax })}
                  >
                    <Trans>Paid before tax</Trans>
                  </CheckBox>
                )}
              </div>
            </div>
          );
        })}
        <button
          type="button"
          className={addLink}
          onClick={() => {
            const pot = config.pots.find(p => !p.isSurplus) ?? config.pots[0];
            onChange({
              contributions: [
                ...config.contributions,
                createMonteCarloContribution(uuid(), pot.id),
              ],
            });
          }}
        >
          <Plus className="size-3.5" />
          <Trans>Add contribution</Trans>
        </button>
      </section>
      <section className="space-y-3">
        <h3 className="text-[14px] font-bold">
          <Trans>Lump sums</Trans>
        </h3>
        {config.lumpSums.map((l, i) => {
          const set = (patch: Partial<typeof l>) =>
            onChange({
              lumpSums: config.lumpSums.map(x =>
                x.id === l.id ? { ...x, ...patch } : x,
              ),
            });
          return (
            <div key={l.id} className={card}>
              <div className="flex items-center gap-2">
                {nameInput(l.name, t('Lump sum {{n}}', { n: i + 1 }), name =>
                  set({ name }),
                )}
                {remove(() =>
                  onChange({
                    lumpSums: config.lumpSums.filter(x => x.id !== l.id),
                  }),
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <CentsField
                  label={t('Amount (net)')}
                  value={l.amount}
                  onChange={amount => set({ amount })}
                />
                <NumberField
                  label={t('At age')}
                  integer
                  min={0}
                  max={130}
                  value={l.age}
                  onChange={v => set({ age: v ?? l.age })}
                />
                <SelectBox
                  label={t('Taken from')}
                  value={l.sourcePotId ?? ''}
                  options={[
                    ['', t('Withdrawal order')] as const,
                    ...potOptions,
                  ]}
                  onChange={v => set({ sourcePotId: v || null })}
                />
                {bands ? (
                  <NumberField
                    label={t('Taxable portion (%)')}
                    scale={100}
                    min={0}
                    max={100}
                    value={l.taxableFraction}
                    onChange={v => set({ taxableFraction: v ?? 0 })}
                  />
                ) : (
                  <NumberField
                    label={t('Taxed at (%)')}
                    scale={100}
                    min={0}
                    max={99}
                    value={l.taxRate}
                    onChange={v => set({ taxRate: v ?? 0 })}
                  />
                )}
              </div>
              <CheckBox
                checked={l.adjustsWithInflation}
                onChange={adjustsWithInflation => set({ adjustsWithInflation })}
              >
                <Trans>Adjust by inflation</Trans>
              </CheckBox>
            </div>
          );
        })}
        <button
          type="button"
          className={addLink}
          onClick={() =>
            onChange({
              lumpSums: [
                ...config.lumpSums,
                createMonteCarloLumpSum(uuid(), config.currentAge + 5),
              ],
            })
          }
        >
          <Plus className="size-3.5" />
          <Trans>Add lump sum</Trans>
        </button>
      </section>
    </>
  );
}
