import { Trans, useTranslation } from 'react-i18next';

import type {
  CategoryGroupEntity,
  ScheduleEntity,
} from '@actual-app/core/types/models';
import type { CleanupTemplate } from '@actual-app/core/types/models/cleanup-templates';
import { useQueryClient } from '@tanstack/react-query';
import { Info, Trash2 } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { useNote } from '#lib/data';

import { AutomationEditorPane } from './AutomationEditorPane';
import type { AutomationEntry } from './automationExamples';
import { AutomationListRow } from './AutomationListRow';
import { CleanupListRow } from './CleanupListRow';
import { isCleanupConfigured } from './cleanupModel';
import { CleanupAutomation } from './editor/CleanupAutomation';
import { EmptyState } from './EmptyState';
import { formatMonthLabel } from './formatMonthLabel';
import { GlobalConflictDetail } from './messages/GlobalConflictDetail';
import { GlobalConflictTitle } from './messages/GlobalConflictTitle';
import { useAutomationsEditor } from './useAutomationsEditor';
import type { UnmigrateArgs } from './useAutomationsEditor';
import { useFormat } from './useFormat';
import { useLocale } from './useLocale';

const sectionLabel =
  'px-1 pt-2 pb-1 text-[11px] font-semibold tracking-[0.04em] text-ink-muted uppercase';
const addButton =
  'w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] font-semibold text-primary hover:bg-primary-soft';

/** Actual's budget automations editor for one category (YNAB-style two-pane dialog). */
export function AutomationsEditorDialog({
  categoryId,
  categoryName,
  needsMigration,
  initialEntries,
  initialCleanup,
  schedules,
  categories,
  month,
  onClose,
  onUnmigrate,
}: {
  categoryId: string;
  categoryName: string;
  needsMigration: boolean;
  initialEntries: AutomationEntry[];
  initialCleanup: CleanupTemplate[];
  schedules: readonly ScheduleEntity[];
  categories: CategoryGroupEntity[];
  month: string;
  onClose: () => void;
  onUnmigrate: (args: UnmigrateArgs) => void;
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { data: notes } = useNote(needsMigration ? categoryId : null);
  const original = (notes ?? '')
    .split('\n')
    .filter(line => /^\s*#(template|goal|cleanup)\b/.test(line))
    .join('\n');
  const ed = useAutomationsEditor({
    categoryId,
    initialEntries,
    initialCleanup,
    schedules,
    categories,
    month,
    onClose: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      onClose();
    },
    onUnmigrate,
  });
  return (
    <Dialog
      opened
      onClose={onClose}
      size={960}
      title={
        <span className="flex flex-col">
          <span className="text-[12px] font-semibold text-ink-muted">
            <Trans>Budget automation</Trans>
          </span>
          {categoryName}
        </span>
      }
      footer={
        <>
          <button
            type="button"
            onClick={ed.onUnmigrate}
            className="mr-auto text-[13px] font-semibold text-primary hover:underline"
          >
            <Trans>Un-migrate to text notes</Trans>
          </button>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={ed.hasErrors || ed.saving}
            onClick={() => void ed.onSave()}
          >
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <div className="-mx-5 -my-4 flex h-[min(640px,70dvh)] flex-col">
        <div className="flex items-center justify-end gap-2 border-b border-line px-5 py-2 text-[13px]">
          <span className="text-ink-muted">
            <Trans>
              Projected for {{ month: formatMonthLabel(month, locale) }}
            </Trans>
          </span>
          <span
            title={t(
              'The projection shows the most that these automations could budget on their own. The actual amount may be smaller when To Budget is empty or when higher-priority categories run first.',
            )}
          >
            <Info className="size-3.5 text-ink-faint" />
          </span>
          <span className="privacy-blur text-[16px] font-bold tabular-nums">
            {format(ed.totalMonthly, 'financial')}
          </span>
        </div>
        {needsMigration && original && (
          <div className="mx-5 mt-3 rounded-lg bg-underfunded-bg/40 px-3 py-2 text-[12px] text-warning">
            <Trans>
              Imported from notes-based templates. Review and Save to complete
              the migration.
            </Trans>
            <details className="mt-1">
              <summary className="cursor-pointer text-[11px] opacity-85">
                <Trans>Show original templates</Trans>
              </summary>
              <pre className="mt-1 rounded bg-black/10 p-2 font-mono text-[11px] whitespace-pre-wrap">
                {original}
              </pre>
            </details>
          </div>
        )}
        {ed.conflicts.map((conflict, i) => (
          <div
            key={i}
            role="alert"
            className="mx-5 mt-3 rounded-lg bg-danger-soft px-3 py-2 text-[12px] text-danger"
          >
            <strong>
              <GlobalConflictTitle conflict={conflict} />.
            </strong>{' '}
            <GlobalConflictDetail conflict={conflict} />
          </div>
        ))}
        <div className="flex min-h-0 flex-1">
          <aside className="scrollbar-thin w-[300px] shrink-0 space-y-1 overflow-y-auto border-r border-line p-3">
            <h3 className={sectionLabel}>
              <Trans>Automations</Trans>
            </h3>
            {ed.contributionEntries.map(({ entry, idx }) => (
              <AutomationListRow
                key={entry.id}
                entry={entry}
                index={idx}
                isActive={!ed.cleanupActive && idx === ed.safeActiveIdx}
                error={ed.automationErrors[idx]}
                contribution={ed.contributions[idx]}
                categoryNameMap={ed.categoryNameMap}
                onSelect={i => ed.setActive({ kind: 'entry', idx: i })}
              />
            ))}
            <button
              type="button"
              className={addButton}
              onClick={() => ed.onAddAutomation()}
            >
              + <Trans>Add an automation</Trans>
            </button>
            <h3 className={`${sectionLabel} mt-3`}>
              <Trans>Options</Trans>
            </h3>
            {ed.optionEntries.map(({ entry, idx }) => (
              <AutomationListRow
                key={entry.id}
                entry={entry}
                index={idx}
                isActive={!ed.cleanupActive && idx === ed.safeActiveIdx}
                error={ed.automationErrors[idx]}
                contribution={null}
                categoryNameMap={ed.categoryNameMap}
                onSelect={i => ed.setActive({ kind: 'entry', idx: i })}
              />
            ))}
            {!ed.hasLimitAutomation && (
              <button
                type="button"
                className={addButton}
                onClick={ed.onAddLimitAutomation}
              >
                + <Trans>Add balance cap</Trans>
              </button>
            )}
            {!ed.hasGoalAutomation && (
              <button
                type="button"
                className={addButton}
                onClick={ed.onAddGoalAutomation}
              >
                + <Trans>Add long-term goal</Trans>
              </button>
            )}
            {isCleanupConfigured(ed.cleanup) || ed.cleanupActive ? (
              <CleanupListRow
                config={ed.cleanup}
                groups={ed.cleanupGroups}
                isActive={ed.cleanupActive}
                onSelect={ed.onAddCleanup}
              />
            ) : (
              <button
                type="button"
                className={addButton}
                onClick={ed.onAddCleanup}
              >
                + <Trans>Add end of month cleanup</Trans>
              </button>
            )}
          </aside>
          <section className="scrollbar-thin min-w-0 flex-1 overflow-y-auto">
            {ed.cleanupActive ? (
              <div className="space-y-3 p-5">
                <CleanupAutomation
                  config={ed.cleanup}
                  groups={ed.cleanupGroups}
                  onChange={ed.setCleanup}
                  onCreateGroup={ed.createCleanupGroup}
                />
                <button
                  type="button"
                  onClick={ed.onDeleteCleanup}
                  className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-danger hover:bg-danger-soft"
                >
                  <Trash2 className="size-4" />
                  <Trans>Remove cleanup</Trans>
                </button>
              </div>
            ) : ed.entries.length === 0 ? (
              <EmptyState onAdd={ed.onAddAutomation} />
            ) : (
              <AutomationEditorPane
                entries={ed.entries}
                activeIdx={ed.safeActiveIdx}
                automationErrors={ed.automationErrors}
                schedules={schedules}
                categories={categories}
                hasLimitAutomation={ed.hasLimitAutomation}
                onAddLimitAutomation={ed.onAddLimitAutomation}
                setEntries={ed.setEntries}
                onDelete={ed.onDelete}
              />
            )}
          </section>
        </div>
      </div>
    </Dialog>
  );
}
