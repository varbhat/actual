import { Trans, useTranslation } from 'react-i18next';

import { Plus } from 'lucide-react';
import { v4 as uuid } from 'uuid';

import { useAccountBalances, useAccounts } from '#lib/data';

import { CheckBox } from './fields/CheckBox';
import {
  createMonteCarloPot,
  createMonteCarloSurplusPot,
  getMonteCarloPotLabel,
} from './monteCarloSimulation';
import type { MonteCarloConfig } from './monteCarloSimulation';
import type { Patch } from './PlanSection';
import { PotCard } from './PotCard';

export function PotsSection({
  config,
  onChange,
}: {
  config: MonteCarloConfig;
  onChange: Patch;
}) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { data: balances } = useAccountBalances();
  const keepsSurplus = config.pots.some(p => p.isSurplus);
  const ordinary = config.pots.filter(p => !p.isSurplus);
  const setKeepSurplus = (keep: boolean) => {
    if (keep) {
      onChange({ pots: [createMonteCarloSurplusPot(uuid()), ...config.pots] });
      return;
    }
    // The surplus pot takes its contributions with it; the plan keeps a pot.
    const surplusIds = config.pots.filter(p => p.isSurplus).map(p => p.id);
    onChange({
      pots: ordinary.length ? ordinary : [createMonteCarloPot(uuid())],
      contributions: config.contributions.filter(
        c => !surplusIds.includes(c.potId),
      ),
    });
  };
  const move = (index: number, dir: -1 | 1) => {
    const pots = [...config.pots];
    const j = index + dir;
    if (j < 0 || j >= pots.length || pots[j].isSurplus) return;
    [pots[index], pots[j]] = [pots[j], pots[index]];
    onChange({ pots });
  };
  return (
    <section className="space-y-3">
      <h3 className="text-[14px] font-bold">
        <Trans>Investment pots</Trans>
      </h3>
      {config.pots.map((pot, i) => (
        <PotCard
          key={pot.id}
          pot={pot}
          label={getMonteCarloPotLabel(config.pots, i, t)}
          accounts={accounts.filter(a => !a.closed)}
          liveBalance={
            pot.accountId
              ? (balances?.get(pot.accountId)?.balance ?? null)
              : null
          }
          taxModel={config.taxModel}
          currentAge={config.currentAge}
          canRemove={ordinary.length > 1}
          canMoveUp={i > 0 && !config.pots[i - 1].isSurplus}
          canMoveDown={i < config.pots.length - 1}
          onChange={patch =>
            onChange({
              pots: config.pots.map(p =>
                p.id === pot.id ? { ...p, ...patch } : p,
              ),
            })
          }
          onRemove={() =>
            onChange({
              pots: config.pots.filter(p => p.id !== pot.id),
              contributions: config.contributions.filter(
                c => c.potId !== pot.id,
              ),
              lumpSums: config.lumpSums.map(l =>
                l.sourcePotId === pot.id ? { ...l, sourcePotId: null } : l,
              ),
            })
          }
          onMove={dir => move(i, dir)}
        />
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() =>
            onChange({ pots: [...config.pots, createMonteCarloPot(uuid())] })
          }
          className="flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline"
        >
          <Plus className="size-3.5" />
          <Trans>Add pot</Trans>
        </button>
        <CheckBox
          checked={!keepsSurplus}
          onChange={spent => setKeepSurplus(!spent)}
        >
          <Trans>Assume any unspent money is spent</Trans>
        </CheckBox>
      </div>
    </section>
  );
}
