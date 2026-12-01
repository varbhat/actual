import { useTranslation } from 'react-i18next';

import type {
  CategoryGroupEntity,
  ScheduleEntity,
} from '@actual-app/core/types/models';
import type { CleanupTemplate } from '@actual-app/core/types/models/cleanup-templates';
import type { Template } from '@actual-app/core/types/models/templates';
import { useQuery } from '@tanstack/react-query';

import { q, runQuery, send } from '#lib/backend';
import { useCategories } from '#lib/data';

import { migrateTemplatesToAutomations } from './migrateTemplatesToAutomations';

/**
 * Loads one category's automations the way desktop-client's modal does:
 * notes-managed categories are re-parsed from their #template/#goal/#cleanup
 * lines first (so the editor starts as a migration), UI-managed ones read
 * goal_def/cleanup_def directly.
 */
export function useAutomationData(categoryId: string) {
  const { t } = useTranslation();
  const { data: cats } = useCategories();
  const category = cats?.list.find(c => c.id === categoryId);
  const needsMigration =
    category != null && category.template_settings?.source !== 'ui';
  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules', 'automations-all'],
    queryFn: () => runQuery<ScheduleEntity[]>(q('schedules').select('*')),
  });
  const loaded = useQuery({
    queryKey: ['categories', 'automations', categoryId, needsMigration],
    enabled: category != null,
    staleTime: 0,
    gcTime: 0,
    queryFn: async () => {
      if (needsMigration) {
        await send('budget/store-note-templates', [categoryId]);
        await send('budget/store-note-cleanups', [categoryId]);
      }
      const result = (await send(
        'budget/get-category-automations',
        categoryId,
      )) as Record<string, Template[]>;
      const rows = await runQuery<Array<{ cleanup_def: unknown }>>(
        q('categories').filter({ id: categoryId }).select(['cleanup_def']),
      );
      const raw = rows[0]?.cleanup_def;
      const cleanup: CleanupTemplate[] =
        typeof raw === 'string' && raw ? JSON.parse(raw) : [];
      return { templates: result[categoryId] ?? [], cleanup };
    },
  });
  // Percentage sources: the two special sources plus income categories.
  const incomeGroups = (cats?.grouped ?? []).filter(g => g.is_income);
  const categories: CategoryGroupEntity[] = [
    {
      id: '',
      name: t('Special categories'),
      categories: [
        { id: 'all income', group: '', name: t('Total of all income') },
        {
          id: 'available funds',
          group: '',
          name: t('Available funds to budget'),
        },
      ],
    } as CategoryGroupEntity,
    ...incomeGroups.map(g => ({ ...g, name: t('Income categories') })),
  ];
  const templates = loaded.data?.templates;
  const unsupported = templates?.some(x => x.type === 'error') ?? false;
  // Templates written by name ("#template 10% of Salary") → category ids.
  const byName = new Map<string, string>();
  for (const g of categories) {
    for (const c of g.categories ?? []) {
      if (c.name) byName.set(c.name.toLowerCase(), c.id);
    }
  }
  const resolved = templates?.map(x =>
    x.type === 'percentage' &&
    x.category &&
    byName.get(x.category.toLowerCase())
      ? { ...x, category: byName.get(x.category.toLowerCase())! }
      : x,
  );
  return {
    category,
    needsMigration,
    schedules,
    categories,
    loading: loaded.isPending,
    unsupported,
    initialEntries:
      resolved && !unsupported
        ? migrateTemplatesToAutomations(resolved, schedules)
        : [],
    initialCleanup: loaded.data?.cleanup ?? [],
  };
}
