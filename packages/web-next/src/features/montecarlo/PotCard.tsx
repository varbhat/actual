import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type {
  AccountEntity,
  MonteCarloTaxModel,
} from '@actual-app/core/types/models';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import { CentsField } from './fields/CentsField';
import { NumberField } from './fields/NumberField';
import { SelectBox } from './fields/SelectBox';
import { InvestmentFields } from './InvestmentFields';
import { mcMoney } from './mcMoney';
import {
  createMonteCarloInvestmentPhase,
  MAX_WITHDRAWAL_TAX_RATE,
} from './monteCarloSimulation';
import type {
  MonteCarloInvestmentPhase,
  MonteCarloPot,
} from './monteCarloSimulation';

const iconButton =
  'rounded p-1 text-ink-muted hover:bg-surface disabled:opacity-30';

export function PotCard({
  pot,
  label,
  accounts,
  liveBalance,
  taxModel,
  currentAge,
  canRemove,
  canMoveUp,
  canMoveDown,
  onChange,
  onRemove,
  onMove,
}: {
  pot: MonteCarloPot;
  label: string;
  accounts: AccountEntity[];
  liveBalance: number | null;
  taxModel: MonteCarloTaxModel;
  currentAge: number;
  canRemove: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onChange: (patch: Partial<MonteCarloPot>) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const setPhase = (id: string, patch: Partial<MonteCarloInvestmentPhase>) =>
    onChange({
      investmentPhases: pot.investmentPhases.map(p =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    });
  if (pot.isSurplus) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-line px-3 py-2 text-[13px]">
        <span className="font-semibold">{label}</span>
        <span className="text-ink-muted">
          <Trans>Starts empty</Trans> ·{' '}
          <Trans>
            Income beyond your spending is saved here and drawn on first. Holds
            cash: no access age, no tax, no fees.
          </Trans>
        </span>
      </div>
    );
  }
  return (
    <div className="space-y-3 rounded-lg border border-line bg-canvas p-3">
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={iconButton}
        >
          {open ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </button>
        <input
          aria-label={t('Pot name')}
          placeholder={label}
          value={pot.name}
          onChange={e => onChange({ name: e.target.value })}
          className={cn(inputClass, 'h-8 max-w-60 text-[13px] font-semibold')}
        />
        <span className="privacy-blur ml-2 text-[13px] text-ink-muted tabular-nums">
          <span className="privacy-blur">
            {mcMoney(liveBalance ?? pot.startingBalance)}
          </span>
        </span>
        <span className="ml-auto flex">
          <button
            type="button"
            aria-label={t('Move pot up')}
            disabled={!canMoveUp}
            onClick={() => onMove(-1)}
            className={iconButton}
          >
            <ArrowUp className="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('Move pot down')}
            disabled={!canMoveDown}
            onClick={() => onMove(1)}
            className={iconButton}
          >
            <ArrowDown className="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('Remove pot')}
            disabled={!canRemove}
            onClick={onRemove}
            className={`${iconButton} hover:text-danger`}
          >
            <Trash2 className="size-4" />
          </button>
        </span>
      </div>
      {open && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block space-y-1 sm:col-span-2">
              <span className="block text-[12px] font-semibold text-ink-muted">
                <Trans>Balance from</Trans>
              </span>
              <select
                value={pot.accountId ?? ''}
                onChange={e => onChange({ accountId: e.target.value || null })}
                className={cn(inputClass, 'h-8 pr-7 text-[13px]')}
              >
                <option value="">
                  <Trans>Entered amount</Trans>
                </option>
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
                {pot.accountId &&
                  !accounts.some(a => a.id === pot.accountId) && (
                    <option value={pot.accountId}>
                      <Trans>Unavailable account</Trans>
                    </option>
                  )}
              </select>
            </label>
            {pot.accountId == null && (
              <CentsField
                label={t('Starting balance')}
                value={pot.startingBalance}
                onChange={startingBalance => onChange({ startingBalance })}
              />
            )}
            <NumberField
              label={t('Accessible from age')}
              integer
              nullable
              min={0}
              max={130}
              placeholder={t('Immediately')}
              value={pot.accessAge}
              onChange={accessAge => onChange({ accessAge })}
            />
            {taxModel === 'flat' ? (
              <NumberField
                label={t('Tax (%)')}
                scale={100}
                min={0}
                max={MAX_WITHDRAWAL_TAX_RATE * 100}
                value={pot.withdrawalTaxRate}
                onChange={v => onChange({ withdrawalTaxRate: v ?? 0 })}
              />
            ) : (
              <NumberField
                label={t('Taxable portion (%)')}
                scale={100}
                min={0}
                max={100}
                value={pot.taxableFraction}
                onChange={v => onChange({ taxableFraction: v ?? 0 })}
              />
            )}
          </div>
          <InvestmentFields value={pot} onChange={onChange} />
          <div className="space-y-2">
            <span className="block text-[12px] font-semibold text-ink-muted">
              <Trans>Investment phases</Trans>
            </span>
            {pot.investmentPhases.length === 0 && (
              <p className="text-[12px] text-ink-muted">
                <Trans>From now: the settings above.</Trans>
              </p>
            )}
            {pot.investmentPhases.map(phase => (
              <div
                key={phase.id}
                className="space-y-2 rounded-md bg-surface/60 p-2"
              >
                <div className="flex items-end gap-2">
                  <NumberField
                    className="w-28"
                    label={t('From age')}
                    integer
                    min={0}
                    max={130}
                    value={phase.fromAge}
                    onChange={v =>
                      setPhase(phase.id, { fromAge: v ?? phase.fromAge })
                    }
                  />
                  <SelectBox
                    className="w-48"
                    label={t('Change')}
                    value={phase.transition}
                    options={[
                      ['at-once', t('All at once')],
                      ['gradual', t('Gradually from the previous phase')],
                    ]}
                    onChange={transition => setPhase(phase.id, { transition })}
                  />
                  <button
                    type="button"
                    aria-label={t('Remove investment phase')}
                    onClick={() =>
                      onChange({
                        investmentPhases: pot.investmentPhases.filter(
                          p => p.id !== phase.id,
                        ),
                      })
                    }
                    className={`${iconButton} mb-1 ml-auto hover:text-danger`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <InvestmentFields
                  value={phase}
                  onChange={patch => setPhase(phase.id, patch)}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const last = pot.investmentPhases.at(-1);
                onChange({
                  investmentPhases: [
                    ...pot.investmentPhases,
                    createMonteCarloInvestmentPhase(
                      uuid(),
                      last ?? pot,
                      Math.max(
                        currentAge + 1,
                        (last?.fromAge ?? currentAge) + 5,
                      ),
                    ),
                  ],
                });
              }}
              className="flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline"
            >
              <Plus className="size-3.5" />
              <Trans>Add investment phase</Trans>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
