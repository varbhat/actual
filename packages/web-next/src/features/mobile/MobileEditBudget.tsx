import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import * as monthUtils from '@actual-app/core/shared/months';
import type {
  CategoryEntity,
  CategoryGroupEntity,
} from '@actual-app/core/types/models';
import { Link } from '@tanstack/react-router';
import {
  ArrowUpDown,
  ChevronRight,
  CirclePlus,
  EyeOff,
  FolderPlus,
  MoreVertical,
} from 'lucide-react';

import { cn } from '#components/ui/cn';
import { useCategoryActions } from '#lib/categories';
import { useCategories } from '#lib/data';
import { readLocal, useLocalState } from '#lib/ui-state';

import { CategoryActionsSheet } from './CategoryActionsSheet';
import { GroupActionsSheet } from './GroupActionsSheet';
import { MobileHeader } from './MobileHeader';
import { NameSheet } from './NameSheet';

type Editing =
  | { kind: 'category'; category: CategoryEntity }
  | { kind: 'group'; group: CategoryGroupEntity }
  | { kind: 'add-category'; group: CategoryGroupEntity }
  | { kind: 'add-group' }
  | null;

/**
 * YNAB's "Edit Plan" for Actual budgets: groups as cards with ⊕ (add category)
 * and ⋮ (rename, hide, delete), tap a category to rename/hide/delete it, plus
 * new category group, reorder and show hidden.
 */
export function MobileEditBudget() {
  const { t } = useTranslation();
  const { data } = useCategories();
  const { createCategory, createGroup } = useCategoryActions();
  const [showHidden, setShowHidden] = useLocalState(
    'mobile-edit-show-hidden',
    false,
  );
  const [editing, setEditing] = useState<Editing>(null);
  const groups = (data?.grouped ?? []).filter(g => showHidden || !g.hidden);
  const expense = groups.filter(g => !g.is_income);
  const income = groups.filter(g => g.is_income);
  const close = () => setEditing(null);
  const groupCard = (group: CategoryGroupEntity) => {
    const categories = (group.categories ?? []).filter(
      c => showHidden || !c.hidden,
    );
    return (
      <section
        key={group.id}
        className="mx-3 mt-3 overflow-hidden rounded-2xl bg-card shadow-sm"
      >
        <div
          className={cn(
            'flex items-center gap-1 border-b border-line py-1.5 pr-1 pl-4',
            group.hidden && 'opacity-60',
          )}
        >
          <h2 className="min-w-0 flex-1 truncate text-[15px] font-bold">
            {group.name}
          </h2>
          {group.hidden && (
            <EyeOff
              aria-label={t('Hidden')}
              className="size-4 text-ink-faint"
            />
          )}
          <button
            type="button"
            aria-label={t('Add category to {{group}}', { group: group.name })}
            onClick={() => setEditing({ kind: 'add-category', group })}
            className="rounded-full p-2 text-primary hover:bg-primary-soft"
          >
            <CirclePlus className="size-5" />
          </button>
          <button
            type="button"
            aria-label={t('{{group}} options', { group: group.name })}
            onClick={() => setEditing({ kind: 'group', group })}
            className="rounded-full p-2 text-ink-muted hover:bg-surface"
          >
            <MoreVertical className="size-5" />
          </button>
        </div>
        {categories.length === 0 && (
          <p className="px-4 py-3 text-[13px] text-ink-muted">
            <Trans>No categories yet.</Trans>
          </p>
        )}
        {categories.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => setEditing({ kind: 'category', category: c })}
            className={cn(
              'flex w-full items-center gap-2 border-b border-line px-4 py-3 text-left text-[15px] last:border-b-0',
              c.hidden && 'text-ink-muted',
            )}
          >
            <span className="min-w-0 flex-1 truncate">{c.name}</span>
            {c.hidden && (
              <EyeOff
                aria-label={t('Hidden')}
                className="size-4 text-ink-faint"
              />
            )}
            <ChevronRight className="size-4 text-ink-faint" />
          </button>
        ))}
      </section>
    );
  };
  return (
    <div className="flex h-full flex-col">
      <MobileHeader title={t('Edit budget')} back />
      <div className="min-h-0 flex-1 overflow-y-auto pb-24">
        <div className="mx-3 mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setEditing({ kind: 'add-group' })}
            className="flex items-center justify-center gap-2 rounded-2xl bg-primary-soft py-3 text-[14px] font-semibold text-primary"
          >
            <FolderPlus className="size-4" />
            <Trans>New category group</Trans>
          </button>
          <Link
            to="/budget/reorder"
            className="flex items-center justify-center gap-2 rounded-2xl bg-primary-soft py-3 text-[14px] font-semibold text-primary"
          >
            <ArrowUpDown className="size-4" />
            <Trans>Reorder categories</Trans>
          </Link>
        </div>
        <label className="mx-3 mt-2 flex items-center justify-between rounded-2xl bg-card px-4 py-3 text-[15px] shadow-sm">
          <Trans>Show hidden categories</Trans>
          <input
            type="checkbox"
            checked={showHidden}
            onChange={e => setShowHidden(e.target.checked)}
            className="size-5 accent-[var(--color-primary)]"
          />
        </label>
        {expense.map(groupCard)}
        {income.length > 0 && (
          <h2 className="mx-4 mt-5 text-[12px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
            <Trans>Income</Trans>
          </h2>
        )}
        {income.map(groupCard)}
      </div>
      {editing?.kind === 'category' && (
        <CategoryActionsSheet category={editing.category} onClose={close} />
      )}
      {editing?.kind === 'group' && (
        <GroupActionsSheet
          group={editing.group}
          month={
            readLocal<string | null>('budget.startMonth', null) ??
            monthUtils.currentMonth()
          }
          onAddCategory={() =>
            setEditing({ kind: 'add-category', group: editing.group })
          }
          onClose={close}
        />
      )}
      {editing?.kind === 'add-category' && (
        <NameSheet
          title={t('New category in {{group}}', { group: editing.group.name })}
          placeholder={t('Category name')}
          saveLabel={t('Add category')}
          onSave={name =>
            createCategory.mutate({
              name,
              groupId: editing.group.id,
              isIncome: !!editing.group.is_income,
            })
          }
          onClose={close}
        />
      )}
      {editing?.kind === 'add-group' && (
        <NameSheet
          title={t('New category group')}
          placeholder={t('Category group name')}
          saveLabel={t('Add category group')}
          onSave={name => createGroup.mutate({ name })}
          onClose={close}
        />
      )}
    </div>
  );
}
