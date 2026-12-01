import { useTranslation } from 'react-i18next';

import { Lock } from 'lucide-react';

import { cn } from '#components/ui/cn';

/** ⓒ cleared toggle; a lock when reconciled (YNAB register style). */
export function ClearedToggle({
  cleared,
  reconciled,
  onToggle,
}: {
  cleared: boolean;
  reconciled: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  if (reconciled) {
    // Clicking the lock offers to unlock the transaction (desktop).
    return (
      <button
        type="button"
        onClick={e => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={t('Reconciled (click to unlock)')}
        title={t('Reconciled (click to unlock)')}
        className="mx-auto grid place-items-center rounded p-0.5 hover:bg-surface-2"
      >
        <Lock className="size-3.5 text-[#4c9a1a]" strokeWidth={2.5} />
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={e => {
        e.stopPropagation();
        onToggle();
      }}
      aria-pressed={cleared}
      aria-label={cleared ? t('Cleared') : t('Uncleared')}
      title={cleared ? t('Cleared') : t('Uncleared')}
      className={cn(
        'mx-auto grid size-4 place-items-center rounded-full text-[10px] font-bold',
        cleared
          ? 'bg-[#4c9a1a] text-white'
          : 'border border-ink-faint text-ink-faint hover:border-ink',
      )}
    >
      c
    </button>
  );
}
