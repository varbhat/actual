import { Trans, useTranslation } from 'react-i18next';

import { dayFromDate, firstDayOfMonth } from '@actual-app/core/shared/months';
import type {
  CategoryGroupEntity,
  ScheduleEntity,
} from '@actual-app/core/types/models';
import { Trash2, TriangleAlert } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import { ActiveEditor } from './ActiveEditor';
import type { AutomationEntry } from './automationExamples';
import type { DisplayTemplateType } from './constants';
import { getDisplayTemplateMeta } from './displayTemplateMeta';
import { AutomationErrorDetail } from './messages/AutomationErrorDetail';
import { AutomationErrorTitle } from './messages/AutomationErrorTitle';
import { getInitialState, templateReducer } from './reducer';
import { TypePicker } from './TypePicker';
import { NON_CONTRIBUTION_TYPES } from './useAutomationsEditor';
import { isBlockingAutomationError } from './validateAutomation';
import type { AutomationErrorKind } from './validateAutomation';

// Only one of each per category (as in Actual).
const SINGLETON_TYPES: ReadonlySet<DisplayTemplateType> = new Set([
  'limit',
  'refill',
  'remainder',
]);

function defaultWeeklyStart(entries: AutomationEntry[]): string {
  const starts: string[] = [];
  for (const { template } of entries) {
    if (template.type === 'periodic' && template.starting) {
      starts.push(template.starting);
    } else if (
      (template.type === 'by' || template.type === 'spend') &&
      template.month
    ) {
      starts.push(`${template.month}-01`);
    }
  }
  return starts.length
    ? starts.reduce((a, b) => (a < b ? a : b))
    : dayFromDate(firstDayOfMonth(new Date()));
}

const sectionLabel =
  'text-[11px] font-semibold tracking-[0.04em] text-ink-muted uppercase';

export function AutomationEditorPane({
  entries,
  activeIdx,
  automationErrors,
  schedules,
  categories,
  hasLimitAutomation,
  onAddLimitAutomation,
  setEntries,
  onDelete,
}: {
  entries: AutomationEntry[];
  activeIdx: number;
  automationErrors: (AutomationErrorKind | null)[];
  schedules: readonly ScheduleEntity[];
  categories: CategoryGroupEntity[];
  hasLimitAutomation: boolean;
  onAddLimitAutomation: () => void;
  setEntries: (fn: (prev: AutomationEntry[]) => AutomationEntry[]) => void;
  onDelete: (index: number) => void;
}) {
  const { t } = useTranslation();
  const active = entries[activeIdx];
  const error = automationErrors[activeIdx];
  const blocking = isBlockingAutomationError(error);
  const state = active ? getInitialState(active.template) : null;
  const dispatch = (action: Parameters<typeof templateReducer>[1]) =>
    setEntries(prev =>
      prev.map((entry, i) => {
        if (i !== activeIdx) return entry;
        const next = templateReducer(getInitialState(entry.template), action);
        return {
          id: entry.id,
          template: {
            ...next.template,
            description: entry.template.description,
          },
          displayType: next.displayType,
        };
      }),
    );
  const setTemplate = (patch: Record<string, unknown>) =>
    setEntries(prev =>
      prev.map((entry, i) =>
        i === activeIdx
          ? {
              ...entry,
              template: {
                ...entry.template,
                ...patch,
              } as AutomationEntry['template'],
            }
          : entry,
      ),
    );
  const disabledTypes = new Set<DisplayTemplateType>();
  entries.forEach((e, i) => {
    if (i !== activeIdx && SINGLETON_TYPES.has(e.displayType)) {
      disabledTypes.add(e.displayType);
    }
  });
  if (!active || !state) {
    return (
      <p className="p-5 text-[13px] text-ink-muted">
        <Trans>Select an automation on the left.</Trans>
      </p>
    );
  }
  const editor = (
    <ActiveEditor
      key={active.id}
      state={state}
      dispatch={dispatch}
      schedules={schedules}
      categories={categories}
      hasLimitAutomation={hasLimitAutomation}
      onAddLimitAutomation={onAddLimitAutomation}
      defaultWeeklyStart={defaultWeeklyStart(entries)}
    />
  );
  const priority =
    'priority' in state.template && typeof state.template.priority === 'number'
      ? state.template.priority
      : null;
  return (
    <div className="space-y-4 p-5">
      {error && (
        <div
          role="alert"
          className={cn(
            'flex gap-2 rounded-lg px-3 py-2.5 text-[13px]',
            blocking
              ? 'bg-danger-soft text-danger'
              : 'bg-underfunded-bg/40 text-warning',
          )}
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <div>
            <div className="font-semibold">
              <AutomationErrorTitle error={error} />
            </div>
            <div className="text-[12px]">
              <AutomationErrorDetail error={error} />
            </div>
          </div>
        </div>
      )}
      {!NON_CONTRIBUTION_TYPES.has(state.displayType) && (
        <section className="space-y-2">
          <h3 className={sectionLabel}>
            <Trans>Automation type</Trans>
          </h3>
          <TypePicker
            active={state.displayType}
            disabledTypes={disabledTypes}
            onPick={type => dispatch({ type: 'set-type', payload: type })}
          />
        </section>
      )}
      {state.displayType === 'refill' ? (
        editor
      ) : (
        <section className="space-y-2">
          <h3 className={sectionLabel}>
            <Trans>Configuration</Trans>
          </h3>
          <div className="space-y-3 rounded-lg border border-line bg-surface/50 p-3">
            {NON_CONTRIBUTION_TYPES.has(state.displayType) && (
              <p className="text-[12px] text-ink-muted">
                {getDisplayTemplateMeta(state.displayType).description}
              </p>
            )}
            {editor}
          </div>
        </section>
      )}
      <div className="flex items-end justify-between gap-3">
        {priority != null ? (
          <label className="space-y-1">
            <span className={sectionLabel}>
              <Trans>Priority</Trans>
            </span>
            <input
              type="number"
              min={0}
              aria-label={t('Priority')}
              value={priority}
              onChange={e => {
                if (e.target.value === '') return;
                const n = Math.round(Number(e.target.value));
                if (!Number.isNaN(n)) setTemplate({ priority: Math.max(0, n) });
              }}
              className={cn(inputClass, 'w-24')}
            />
          </label>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => onDelete(activeIdx)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-danger hover:bg-danger-soft"
        >
          <Trash2 className="size-4" />
          <Trans>Delete automation</Trans>
        </button>
      </div>
      <label className="block space-y-1">
        <span className={sectionLabel}>
          <Trans>Note</Trans>
        </span>
        <textarea
          aria-label={t('Automation note')}
          rows={3}
          placeholder={t('Note')}
          value={active.template.description ?? ''}
          onChange={e =>
            setTemplate({
              description:
                e.target.value.trim() === '' ? undefined : e.target.value,
            })
          }
          className={cn(inputClass, 'h-auto py-2')}
        />
      </label>
    </div>
  );
}
