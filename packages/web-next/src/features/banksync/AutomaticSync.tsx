import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { selectClass } from '#features/settings/fieldClass';
import { useSyncedPref } from '#lib/prefs';

/** `bank-sync-interval` (minutes; empty = never). */
export function AutomaticSync() {
  const { t } = useTranslation();
  const [interval = '', setInterval] = useSyncedPref('bank-sync-interval');
  const presets: Array<[string, string]> = [
    ['', t('Never')],
    ['720', t('Every 12 hours')],
    ['1440', t('Every day')],
    ['10080', t('Every week')],
  ];
  const isCustom = !!interval && !presets.some(([v]) => v === interval);
  return (
    <div className="flex flex-wrap items-center gap-2 text-[14px]">
      <span className="font-semibold">
        <Trans>Sync automatically</Trans>
      </span>
      <select
        aria-label={t('Sync automatically')}
        className={cn(selectClass, 'h-8 w-48 text-[13px]')}
        value={isCustom ? 'custom' : interval}
        onChange={e =>
          setInterval(
            (e.target.value === 'custom' ? '60' : e.target.value) as never,
          )
        }
      >
        {presets.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
        <option value="custom">
          <Trans>Custom…</Trans>
        </option>
      </select>
      {isCustom && (
        <label className="flex items-center gap-1">
          {t('every')}
          <input
            type="number"
            min={15}
            className="h-8 w-24 rounded-lg border border-line-strong bg-canvas px-2 text-[13px]"
            defaultValue={interval}
            onBlur={e =>
              setInterval(
                String(Math.max(15, Number(e.target.value) || 15)) as never,
              )
            }
          />
          {t('minutes')}
        </label>
      )}
    </div>
  );
}
