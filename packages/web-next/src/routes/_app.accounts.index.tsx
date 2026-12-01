import type { RuleConditionEntity } from '@actual-app/core/types/models';
import { createFileRoute } from '@tanstack/react-router';

import { AccountPage } from '#features/accounts/AccountPage';
import { MobileAccounts } from '#features/mobile/MobileAccounts';
import { MobileRegister } from '#features/mobile/MobileRegister';
import { useIsNarrow } from '#lib/useIsNarrow';

function activityConditions(
  category: string | undefined,
  month: string | undefined,
): RuleConditionEntity[] | undefined {
  if (!category) return undefined;
  return [
    { field: 'category', op: 'is', value: category, type: 'id' },
    ...(month
      ? [
          {
            field: 'date',
            op: 'is',
            value: month,
            options: { month: true },
            type: 'date',
          } as RuleConditionEntity,
        ]
      : []),
  ] as RuleConditionEntity[];
}

/** Report drill-down filters (desktop showActivity's filterConditions). */
function parseConditions(value: unknown): RuleConditionEntity[] | undefined {
  const list =
    typeof value === 'string'
      ? (() => {
          try {
            return JSON.parse(value) as unknown;
          } catch {
            return undefined;
          }
        })()
      : value;
  if (!Array.isArray(list) || !list.length) return undefined;
  const valid = list.filter(
    (c): c is RuleConditionEntity =>
      !!c &&
      typeof c === 'object' &&
      typeof (c as { field?: unknown }).field === 'string' &&
      typeof (c as { op?: unknown }).op === 'string',
  );
  return valid.length ? valid : undefined;
}

export const Route = createFileRoute('/_app/accounts/')({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    q?: string;
    all?: boolean;
    category?: string;
    month?: string;
    conditions?: RuleConditionEntity[];
  } => ({
    ...(typeof search.q === 'string' && search.q ? { q: search.q } : {}),
    // Budget "Spent" drill-down: category + month filter (desktop onShowActivity).
    ...(typeof search.category === 'string' && search.category
      ? { category: search.category }
      : {}),
    ...(typeof search.month === 'string' && /^\d{4}-\d{2}$/.test(search.month)
      ? { month: search.month }
      : {}),
    ...(parseConditions(search.conditions)
      ? { conditions: parseConditions(search.conditions) }
      : {}),
    ...(search.all === true || search.all === 'true' ? { all: true } : {}),
  }),
  component: function AllAccounts() {
    const { q, all, category, month, conditions } = Route.useSearch();
    const narrow = useIsNarrow();
    if (narrow) {
      const filtered = conditions ?? activityConditions(category, month);
      return all || q || filtered ? (
        <MobileRegister
          key={`${q ?? ''}|${JSON.stringify(filtered ?? null)}`}
          accountId={null}
          initialSearch={q}
          conditions={filtered}
        />
      ) : (
        <MobileAccounts />
      );
    }
    return (
      <AccountPage
        key={`${category ?? ''}|${month ?? ''}|${JSON.stringify(conditions ?? null)}`}
        accountId={null}
        initialSearch={q}
        initialConditions={conditions ?? activityConditions(category, month)}
      />
    );
  },
});
