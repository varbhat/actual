import { useTranslation } from 'react-i18next';

// YNAB app "Reorder Categories": move groups and categories up or down
// (Actual's category-move / category-group-move).
import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp } from 'lucide-react';

import { send } from '#lib/backend';
import { useCategories } from '#lib/data';

import { MobileHeader } from './MobileHeader';

export function ReorderCategoriesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: cats } = useCategories();
  const groups = (cats?.grouped ?? []) as CategoryGroupEntity[];
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  const moveGroup = async (i: number, d: -1 | 1) => {
    const list = groups.filter(g => !!g.is_income === !!groups[i].is_income);
    const j = list.indexOf(groups[i]) + d;
    if (j < 0 || j >= list.length) return;
    // "insert before target"; moving down targets the item after the next one.
    const target = d < 0 ? list[j].id : (list[j + 1]?.id ?? null);
    await send('category-group-move', { id: groups[i].id, targetId: target });
    await refresh();
  };
  const moveCat = async (g: CategoryGroupEntity, ci: number, d: -1 | 1) => {
    const list = g.categories ?? [];
    const j = ci + d;
    if (j < 0 || j >= list.length) return;
    const target = d < 0 ? list[j].id : (list[j + 1]?.id ?? null);
    await send('category-move', {
      id: list[ci].id,
      groupId: g.id,
      targetId: target,
    });
    await refresh();
  };
  const btn = 'rounded-full p-2 text-primary disabled:opacity-30';
  return (
    <div className="flex h-full flex-col">
      <MobileHeader title={t('Reorder categories')} back />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 pb-10">
        {groups.map((g, gi) => (
          <section
            key={g.id}
            className="overflow-hidden rounded-2xl bg-card shadow-sm"
          >
            <div className="flex items-center gap-1 border-b border-line bg-surface/60 px-4 py-2 font-bold">
              <span className="flex-1 truncate">{g.name}</span>
              <button
                type="button"
                aria-label={t('Move {{name}} up', { name: g.name })}
                onClick={() => void moveGroup(gi, -1)}
                className={btn}
              >
                <ArrowUp className="size-4" />
              </button>
              <button
                type="button"
                aria-label={t('Move {{name}} down', { name: g.name })}
                onClick={() => void moveGroup(gi, 1)}
                className={btn}
              >
                <ArrowDown className="size-4" />
              </button>
            </div>
            {(g.categories ?? []).map((c, ci, list) => (
              <div
                key={c.id}
                className="flex items-center gap-1 border-b border-line px-4 py-1.5 last:border-b-0"
              >
                <span className="flex-1 truncate text-[15px]">{c.name}</span>
                <button
                  type="button"
                  disabled={ci === 0}
                  aria-label={t('Move {{name}} up', { name: c.name })}
                  onClick={() => void moveCat(g, ci, -1)}
                  className={btn}
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={ci === list.length - 1}
                  aria-label={t('Move {{name}} down', { name: c.name })}
                  onClick={() => void moveCat(g, ci, 1)}
                  className={btn}
                >
                  <ArrowDown className="size-4" />
                </button>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
