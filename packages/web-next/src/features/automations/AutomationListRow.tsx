import { useTranslation } from 'react-i18next';

import { TriangleAlert } from 'lucide-react';

import { cn } from '#components/ui/cn';

import type { AutomationEntry } from './automationExamples';
import { getDisplayTemplateMeta } from './displayTemplateMeta';
import { AutomationErrorShort } from './messages/AutomationErrorShort';
import { LimitAutomationShort } from './summary/LimitAutomationShort';
import { TemplateSentence } from './summary/TemplateSentence';
import { NON_CONTRIBUTION_TYPES } from './useAutomationsEditor';
import { useFormat } from './useFormat';
import { isBlockingAutomationError } from './validateAutomation';
import type { AutomationErrorKind } from './validateAutomation';

export function AutomationListRow({
  entry,
  index,
  isActive,
  error,
  contribution,
  categoryNameMap,
  onSelect,
}: {
  entry: AutomationEntry;
  index: number;
  isActive: boolean;
  error: AutomationErrorKind | null;
  contribution: number | null;
  categoryNameMap: Record<string, string>;
  onSelect: (index: number) => void;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const meta = getDisplayTemplateMeta(entry.displayType);
  const Icon = meta.icon;
  const blocking = isBlockingAutomationError(error);
  const priority =
    'priority' in entry.template && typeof entry.template.priority === 'number'
      ? entry.template.priority
      : null;
  return (
    <button
      type="button"
      aria-label={t('Select automation')}
      aria-current={isActive}
      onClick={() => onSelect(index)}
      title={entry.template.description}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left',
        isActive
          ? 'border-primary bg-primary-soft'
          : error
            ? blocking
              ? 'border-danger/40 bg-danger-soft'
              : 'border-warning/40 bg-underfunded-bg/30'
            : 'border-transparent hover:bg-surface',
      )}
    >
      <span
        className={cn(
          'mt-0.5 grid size-7 shrink-0 place-items-center rounded-md',
          error
            ? blocking
              ? 'text-danger'
              : 'text-warning'
            : isActive
              ? 'bg-canvas text-primary'
              : 'bg-surface text-ink-muted',
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'flex items-center gap-1 text-[13px] font-semibold',
            error && (blocking ? 'text-danger' : 'text-warning'),
          )}
        >
          {meta.label}
          {error && <TriangleAlert className="size-3" />}
        </span>
        <span
          className={cn(
            'block truncate text-[12px]',
            error
              ? blocking
                ? 'text-danger'
                : 'text-warning'
              : 'text-ink-muted',
          )}
        >
          {error ? (
            <AutomationErrorShort error={error} />
          ) : entry.template.type === 'limit' ? (
            <LimitAutomationShort template={entry.template} />
          ) : (
            <TemplateSentence
              template={entry.template}
              categoryNameMap={categoryNameMap}
            />
          )}
        </span>
      </span>
      {!NON_CONTRIBUTION_TYPES.has(entry.displayType) && (
        <span className="shrink-0 text-right">
          <span
            className={cn(
              'privacy-blur block text-[12px] font-semibold tabular-nums',
              !contribution && 'text-ink-muted',
            )}
          >
            {contribution == null || Number.isNaN(contribution)
              ? '—'
              : contribution > 0
                ? `+${format(contribution, 'financial')}`
                : format(contribution, 'financial')}
          </span>
          {priority != null && (
            <span className="block text-[11px] text-ink-faint">
              {t('Priority: {{priority}}', { priority })}
            </span>
          )}
        </span>
      )}
    </button>
  );
}
