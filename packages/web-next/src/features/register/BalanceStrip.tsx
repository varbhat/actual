import { useTranslation } from 'react-i18next';

import { Figure } from './BalanceFigure';

/** "Cleared + Uncleared = Working Balance" strip (YNAB register header). */
export function BalanceStrip({
  cleared,
  uncleared,
  balance,
  selectedTotal,
  selectedCount,
  filteredTotal = null,
}: {
  cleared: number;
  uncleared: number;
  balance: number;
  selectedTotal: number | null;
  selectedCount: number;
  /** Sum of the transactions the search/filters match (desktop's filtered balance). */
  filteredTotal?: number | null;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex shrink-0 flex-wrap items-end gap-x-4 gap-y-2 border-b border-line px-6 py-3">
      <Figure value={cleared} label={t('Cleared balance')} />
      <span className="pb-4 text-ink-muted">+</span>
      <Figure value={uncleared} label={t('Uncleared balance')} />
      <span className="pb-4 text-ink-muted">=</span>
      <Figure value={balance} label={t('Working balance')} />
      {(selectedTotal != null || filteredTotal != null) && (
        <div className="ml-auto flex gap-6 text-right">
          {filteredTotal != null && (
            <Figure value={filteredTotal} label={t('Filtered balance')} />
          )}
          {selectedTotal != null && (
            <Figure
              value={selectedTotal}
              label={t('Selected total ({{count}})', { count: selectedCount })}
            />
          )}
        </div>
      )}
    </div>
  );
}
