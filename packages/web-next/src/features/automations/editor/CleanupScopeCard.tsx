import { Trans, useTranslation } from 'react-i18next';

import { Trash2 } from 'lucide-react';

import { IntField } from '#features/automations/IntField';

const check = 'size-4 accent-[var(--color-primary)]';

/** One cleanup scope (global or a named pool): send / receive leftover. */
export function CleanupScopeCard({
  title,
  sendLabel,
  takeLabel,
  send,
  take,
  weight,
  overspendOnly,
  showOverspendOnly,
  onChange,
  onRemove,
}: {
  title: string;
  sendLabel: string;
  takeLabel: string;
  send: boolean;
  take: boolean;
  weight: number;
  overspendOnly: boolean;
  showOverspendOnly: boolean;
  onChange: (patch: {
    send?: boolean;
    take?: boolean;
    weight?: number;
    overspendOnly?: boolean;
  }) => void;
  onRemove?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="space-y-2 rounded-lg border border-line bg-canvas p-3 text-[13px]">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
          {title}
        </span>
        {onRemove && (
          <button
            type="button"
            aria-label={t('Remove pool')}
            onClick={onRemove}
            className="rounded p-1 text-ink-muted hover:text-danger"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          className={check}
          checked={send}
          onChange={e => onChange({ send: e.target.checked })}
        />
        {sendLabel}
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          className={check}
          checked={take}
          onChange={e => onChange({ take: e.target.checked })}
        />
        {takeLabel}
      </label>
      {take && (
        <div className="ml-6 space-y-2">
          {showOverspendOnly && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className={check}
                checked={overspendOnly}
                onChange={e => onChange({ overspendOnly: e.target.checked })}
              />
              <Trans>Only enough to cover any overspending</Trans>
            </label>
          )}
          {!overspendOnly && (
            <div className="w-32">
              <IntField
                label={t('Weight')}
                value={weight}
                onChange={w => onChange({ weight: w })}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
