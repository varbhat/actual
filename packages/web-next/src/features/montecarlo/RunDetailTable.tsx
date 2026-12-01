import { useTranslation } from 'react-i18next';

import { mcMoney } from './mcMoney';
import { getMonteCarloSurplusPotLabel } from './monteCarloSimulation';
import type {
  MonteCarloConfig,
  MonteCarloRunDetailRow,
} from './monteCarloSimulation';
import { buildMonteCarloYearStory } from './monteCarloYearStory';

/** One simulated run, year by year, with Actual's plain-English story per year. */
export function RunDetailTable({
  rows,
  config,
}: {
  rows: MonteCarloRunDetailRow[];
  config: MonteCarloConfig;
}) {
  const { t } = useTranslation();
  const funded = rows.filter(r => !r.afterDepletion);
  const surplusPotName = getMonteCarloSurplusPotLabel(config.pots, t);
  const hasSurplusPot = config.pots.some(p => p.isSurplus);
  const lumpSumNames = config.lumpSums.map(
    (l, i) => l.name || t('Lump sum {{n}}', { n: i + 1 }),
  );
  const money = (v: number) => (
    <span className="privacy-blur">{mcMoney(v)}</span>
  );
  const cols = [
    t('Age'),
    t('Start'),
    t('Income'),
    t('Contributions'),
    t('Spent'),
    t('Tax'),
    t('Fees'),
    t('Growth'),
    t('End'),
  ];
  return (
    <div className="scrollbar-thin max-h-[520px] overflow-auto rounded-lg border border-line">
      <table className="w-full min-w-[820px] text-[12px] tabular-nums">
        <thead className="sticky top-0 bg-surface text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
          <tr>
            {cols.map((c, i) => (
              <th
                key={c}
                className={`px-2 py-2 ${i === 0 ? 'text-left' : 'text-right'}`}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {funded.map(row => (
            <tr key={row.year} className="border-t border-line align-top">
              <td className="px-2 py-1.5 font-semibold">
                {config.currentAge + row.year - 1}
              </td>
              <td className="px-2 py-1.5 text-right">
                <span className="privacy-blur">{money(row.startBalance)}</span>
              </td>
              <td className="px-2 py-1.5 text-right">
                <span className="privacy-blur">{money(row.income)}</span>
              </td>
              <td className="px-2 py-1.5 text-right">
                <span className="privacy-blur">{money(row.contributions)}</span>
              </td>
              <td className="px-2 py-1.5 text-right">
                <span className="privacy-blur">{money(row.spent)}</span>
              </td>
              <td className="px-2 py-1.5 text-right">
                <span className="privacy-blur">
                  {money(row.taxPaid + row.incomeTax + row.lumpSumTax)}
                </span>
              </td>
              <td className="px-2 py-1.5 text-right">
                <span className="privacy-blur">{money(row.feesPaid)}</span>
              </td>
              <td
                className={`px-2 py-1.5 text-right ${row.growth < 0 ? 'text-danger' : ''}`}
              >
                <span className="privacy-blur">{money(row.growth)}</span>
              </td>
              <td className="px-2 py-1.5 text-right font-semibold">
                <span className="privacy-blur">{money(row.endBalance)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ol className="space-y-1 border-t border-line p-3 text-[12px] text-ink-muted">
        {funded.map(row => {
          const story = buildMonteCarloYearStory({
            row,
            withdrawalRule: config.withdrawalRule,
            surplusPotName,
            hasSurplusPot,
            lumpSumNames,
            format: v => mcMoney(v),
            translate: t,
          });
          return story.length ? (
            <li key={row.year}>
              <span className="font-semibold text-ink">
                {t('Age {{age}}', { age: config.currentAge + row.year - 1 })}:
              </span>{' '}
              <span className="privacy-blur">{story.join(' ')}</span>
            </li>
          ) : null;
        })}
      </ol>
    </div>
  );
}
