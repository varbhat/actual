import { Trans, useTranslation } from 'react-i18next';

import { ChevronDown, Columns3 } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Popover } from '#components/ui/Popover';

export type ViewOptions = {
  showReconciled: boolean;
  /** Show split transactions collapsed to their parent row (desktop's expand-splits). */
  collapseSplits?: boolean;
  /** @deprecated column visibility now lives in the synced transaction-table-columns prefs. */
  showBalance?: boolean;
  /** @deprecated see showBalance. */
  showCleared?: boolean;
  /** @deprecated see showBalance. */
  showNotes?: boolean;
};

/** YNAB's "View ▾" options: which rows/columns the register shows. */
export function ViewMenu({
  value,
  onChange,
  canShowBalance,
  balanceShown,
  onBalance,
  onManageColumns,
}: {
  value: ViewOptions;
  onChange: (v: ViewOptions) => void;
  canShowBalance: boolean;
  balanceShown: boolean;
  onBalance: (show: boolean) => void;
  onManageColumns: () => void;
}) {
  const { t } = useTranslation();
  const row = (key: keyof ViewOptions, label: string, disabled = false) => (
    <label
      className="flex cursor-pointer items-center gap-2 py-1 text-[13px]"
      key={key}
    >
      <input
        type="checkbox"
        disabled={disabled}
        checked={!!value[key]}
        onChange={e => onChange({ ...value, [key]: e.target.checked })}
        className="size-4 accent-[var(--color-primary)]"
      />
      <span className={disabled ? 'text-ink-faint' : undefined}>{label}</span>
    </label>
  );
  return (
    <Popover
      width={260}
      position="bottom-end"
      target={
        <Button variant="ghost" size="sm">
          <Trans>View</Trans> <ChevronDown className="size-4" />
        </Button>
      }
    >
      <div className="mb-1 text-[14px] font-bold">
        <Trans>View options</Trans>
      </div>
      {row('showReconciled', t('Show reconciled transactions'))}
      {row('collapseSplits', t('Collapse split transactions'))}
      <label className="flex cursor-pointer items-center gap-2 py-1 text-[13px]">
        <input
          type="checkbox"
          disabled={!canShowBalance}
          checked={balanceShown}
          onChange={e => onBalance(e.target.checked)}
          className="size-4 accent-[var(--color-primary)]"
        />
        <span className={!canShowBalance ? 'text-ink-faint' : undefined}>
          <Trans>Show running balance</Trans>
        </span>
      </label>
      <Button
        variant="ghost"
        size="sm"
        className="mt-1 w-full justify-start"
        icon={<Columns3 className="size-4" />}
        onClick={onManageColumns}
      >
        <Trans>Manage columns…</Trans>
      </Button>
    </Popover>
  );
}
