import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CategoryEntity } from '@actual-app/core/types/models';
import type { Template } from '@actual-app/core/types/models/templates';

import { Button } from '#components/ui/Button';
import { useCategories } from '#lib/data';

import { BudgetAutomationsDialog } from './BudgetAutomationsDialog';
import { cleanupDefToEditor, isCleanupConfigured } from './cleanupModel';
import { displayTemplateTypes } from './constants';
import { migrateTemplatesToAutomations } from './migrateTemplatesToAutomations';
import { CleanupAutomationReadOnly } from './summary/CleanupAutomationReadOnly';
import { TemplateSentence } from './summary/TemplateSentence';
import { useCleanupGroups } from './useCleanupGroups';

function parse<T>(json: string | undefined): T[] {
  try {
    const v: unknown = json ? JSON.parse(json) : [];
    return Array.isArray(v) ? (v as T[]) : [];
  } catch {
    return [];
  }
}

/**
 * Body of the inspector's Goal card (YNAB's Target card, Actual's goals):
 * the category's budget automations, or YNAB's "How much do you need for X?"
 * prompt, with the editor behind "Create goal" / "Edit goal".
 */
export function GoalAutomations({
  category,
  month,
  hasGoal,
}: {
  category: CategoryEntity;
  month: string;
  /** loot-core already reports a goal (e.g. notes templates not yet migrated). */
  hasGoal: boolean;
}) {
  const { t } = useTranslation();
  const { data: cats } = useCategories();
  const { groups } = useCleanupGroups();
  const [open, setOpen] = useState(false);
  const uiManaged = category.template_settings?.source === 'ui';
  const entries = uiManaged
    ? migrateTemplatesToAutomations(
        parse<Template>(category.goal_def).filter(x => x.type !== 'error'),
      ).sort(
        (a, b) =>
          displayTemplateTypes.indexOf(a.displayType) -
          displayTemplateTypes.indexOf(b.displayType),
      )
    : [];
  const cleanup = cleanupDefToEditor(
    uiManaged ? parse(category.cleanup_def) : [],
  );
  const names = Object.fromEntries((cats?.list ?? []).map(c => [c.id, c.name]));
  const configured =
    entries.length > 0 || isCleanupConfigured(cleanup) || hasGoal;
  return (
    <div className="space-y-2 text-[13px]">
      {configured ? (
        (entries.length > 0 || isCleanupConfigured(cleanup)) && (
          <ul className="space-y-1 rounded-lg bg-surface px-3 py-2">
            {entries.map(e => (
              <li key={e.id}>
                <TemplateSentence
                  template={e.template}
                  categoryNameMap={names}
                />
              </li>
            ))}
            {isCleanupConfigured(cleanup) && (
              <li>
                <CleanupAutomationReadOnly config={cleanup} groups={groups} />
              </li>
            )}
          </ul>
        )
      ) : (
        <>
          <p className="font-semibold">
            {t('How much do you need for {{name}}?', { name: category.name })}
          </p>
          <p className="text-ink-muted">
            <Trans>
              When you set a goal, Actual works out how much to budget each
              month to stay on track.
            </Trans>
          </p>
          <p className="text-[12px] text-ink-muted">
            {t(
              'You can also add a template line to this category\'s notes (for example "#template 50").',
            )}
          </p>
        </>
      )}
      <Button
        size="sm"
        variant={configured ? 'secondary' : 'primary'}
        className="w-full"
        onClick={() => setOpen(true)}
      >
        {configured ? <Trans>Edit goal</Trans> : <Trans>Create goal</Trans>}
      </Button>
      {open && (
        <BudgetAutomationsDialog
          categoryId={category.id}
          month={month}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
