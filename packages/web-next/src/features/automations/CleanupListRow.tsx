import { Trans, useTranslation } from 'react-i18next';

import { Recycle } from 'lucide-react';

import { cn } from '#components/ui/cn';

import type { CleanupConfig } from './cleanupModel';
import { CleanupAutomationReadOnly } from './summary/CleanupAutomationReadOnly';
import type { CleanupGroup } from './useCleanupGroups';

export function CleanupListRow({
  config,
  groups,
  isActive,
  onSelect,
}: {
  config: CleanupConfig;
  groups: CleanupGroup[];
  isActive: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      aria-label={t('Select cleanup')}
      aria-current={isActive}
      onClick={onSelect}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left',
        isActive
          ? 'border-primary bg-primary-soft'
          : 'border-transparent hover:bg-surface',
      )}
    >
      <span
        className={cn(
          'mt-0.5 grid size-7 shrink-0 place-items-center rounded-md',
          isActive ? 'bg-canvas text-primary' : 'bg-surface text-ink-muted',
        )}
      >
        <Recycle className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold">
          <Trans>End of month cleanup</Trans>
        </span>
        <span className="block truncate text-[12px] text-ink-muted">
          <CleanupAutomationReadOnly config={config} groups={groups} />
        </span>
      </span>
    </button>
  );
}
