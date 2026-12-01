import { Trans, useTranslation } from 'react-i18next';

import { Plus, Trash2 } from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import { CentsField } from './fields/CentsField';
import { NumberField } from './fields/NumberField';
import { SelectBox } from './fields/SelectBox';
import { ruleOptions, strategyOptions } from './labels';
import {
  createMonteCarloSpendingPhase,
  WITHDRAWAL_RULE_DEFAULTS,
} from './monteCarloSimulation';
import type {
  MonteCarloConfig,
  MonteCarloSpendingPhase,
} from './monteCarloSimulation';
import type { Patch } from './PlanSection';
import { WithdrawalRuleFields } from './WithdrawalRuleFields';

export function SpendingSection({
  config,
  onChange,
}: {
  config: MonteCarloConfig;
  onChange: Patch;
}) {
  const { t } = useTranslation();
  const setPhase = (id: string, patch: Partial<MonteCarloSpendingPhase>) =>
    onChange({
      spendingPhases: config.spendingPhases.map(p =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    });
  return (
    <section className="space-y-3">
      <h3 className="text-[14px] font-bold">
        <Trans>Spending</Trans>
      </h3>
      {config.spendingPhases.map((phase, i) => (
        <div
          key={phase.id}
          className="grid items-end gap-3 sm:grid-cols-[1fr_120px_180px_auto]"
        >
          <label className="block space-y-1">
            <span className="block text-[12px] font-semibold text-ink-muted">
              <Trans>Phase</Trans>
            </span>
            <input
              aria-label={t('Phase name')}
              placeholder={t('Phase {{n}}', { n: i + 1 })}
              value={phase.name}
              onChange={e => setPhase(phase.id, { name: e.target.value })}
              className={cn(inputClass, 'h-8 text-[13px]')}
            />
          </label>
          <NumberField
            label={t('From age')}
            integer
            nullable
            min={0}
            max={130}
            placeholder={t('Immediately')}
            value={phase.fromAge}
            onChange={fromAge => setPhase(phase.id, { fromAge })}
          />
          <CentsField
            label={t('Yearly spending')}
            value={phase.annualWithdrawal}
            onChange={annualWithdrawal =>
              setPhase(phase.id, { annualWithdrawal })
            }
          />
          <button
            type="button"
            aria-label={t('Remove phase')}
            disabled={config.spendingPhases.length <= 1}
            onClick={() =>
              onChange({
                spendingPhases: config.spendingPhases.filter(
                  p => p.id !== phase.id,
                ),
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
            spendingPhases: [
              ...config.spendingPhases,
              createMonteCarloSpendingPhase(
                uuid(),
                Math.max(
                  config.currentAge + 1,
                  (config.spendingPhases.at(-1)?.fromAge ?? config.currentAge) +
                    10,
                ),
              ),
            ],
          })
        }
        className="flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline"
      >
        <Plus className="size-3.5" />
        <Trans>Add spending phase</Trans>
      </button>
      <div className="grid gap-3 sm:grid-cols-3">
        <CentsField
          label={t('Minimum spending')}
          value={config.minimumSpending}
          onChange={minimumSpending => onChange({ minimumSpending })}
        />
        <SelectBox
          label={t('Withdrawal order')}
          value={config.withdrawalStrategy}
          options={strategyOptions(t)}
          onChange={withdrawalStrategy => onChange({ withdrawalStrategy })}
        />
        <SelectBox
          label={t('Withdrawal rule')}
          value={config.withdrawalRule.type}
          options={ruleOptions(t)}
          onChange={type =>
            onChange({
              withdrawalRule: {
                ...WITHDRAWAL_RULE_DEFAULTS,
                ...config.withdrawalRule,
                type,
              },
            })
          }
        />
      </div>
      <WithdrawalRuleFields
        rule={config.withdrawalRule}
        onChange={patch =>
          onChange({ withdrawalRule: { ...config.withdrawalRule, ...patch } })
        }
      />
    </section>
  );
}
