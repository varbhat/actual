import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { PayeeEntity, RuleEntity } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { CirclePlus } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/TextInput';
import { InspectorCard } from '#features/budget/InspectorCard';
import { RuleEditorDialog } from '#features/rules/RuleEditorDialog';
import { actionText, conditionText } from '#features/rules/ruleText';
import { useNameLookups } from '#features/rules/useNameLookups';
import { send } from '#lib/backend';

import { useLearnCategoriesEnabled, usePayeeActions } from './lib';
import { PayeeLocationsCard } from './PayeeLocationsCard';

/** Detail for one payee (YNAB's Manage Payees right pane, Actual's fields). */
export function SinglePayeePanel({ payee }: { payee: PayeeEntity }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const actions = usePayeeActions();
  const names = useNameLookups();
  const [name, setName] = useState(payee.name);
  const [editing, setEditing] = useState<RuleEntity | null | 'new'>(null);
  useEffect(() => setName(payee.name), [payee.name]);
  const { data: rules = [] } = useQuery({
    queryKey: ['rules', 'payee', payee.id],
    queryFn: async () =>
      (await send('payees-get-rules', { id: payee.id })) as RuleEntity[],
  });
  const isTransfer = !!payee.transfer_acct;
  const learningEnabled = useLearnCategoriesEnabled();
  return (
    <div className="space-y-3">
      <InspectorCard title={t('Payee name')}>
        <form
          className="flex gap-2"
          onSubmit={e => {
            e.preventDefault();
            if (name.trim() && name !== payee.name) {
              actions.update.mutate([{ id: payee.id, name: name.trim() }]);
            }
          }}
        >
          <TextInput
            value={name}
            disabled={isTransfer}
            onChange={e => setName(e.target.value)}
            onBlur={e => e.currentTarget.form?.requestSubmit()}
          />
        </form>
        <button
          type="button"
          className="mt-2 text-[13px] font-semibold text-primary hover:underline"
          onClick={() =>
            void navigate({ to: '/accounts', search: { q: payee.name } })
          }
        >
          <Trans>Show transactions</Trans>
        </button>
      </InspectorCard>
      {!isTransfer && (
        <InspectorCard title={t('Categorization')}>
          {learningEnabled ? (
            <label className="flex items-center justify-between gap-3 py-1 text-[13px]">
              <span>
                <span className="block font-semibold">
                  <Trans>Learn categories</Trans>
                </span>
                <span className="block text-[12px] text-ink-muted">
                  <Trans>
                    Automatically create rules from the categories you choose
                    for this payee.
                  </Trans>
                </span>
              </span>
              <input
                type="checkbox"
                checked={payee.learn_categories !== false}
                onChange={e =>
                  actions.update.mutate([
                    { id: payee.id, learn_categories: e.target.checked },
                  ])
                }
                className="size-4 accent-[var(--color-primary)]"
              />
            </label>
          ) : (
            <p className="py-1 text-[12px] text-ink-muted">
              <Trans>
                Category learning is turned off for all payees. Turn it on from
                the Category learning button above.
              </Trans>
            </p>
          )}
          <label className="flex items-center justify-between gap-3 py-1 text-[13px]">
            <span className="font-semibold">
              <Trans>Favorite</Trans>
            </span>
            <input
              type="checkbox"
              checked={!!payee.favorite}
              onChange={e =>
                actions.update.mutate([
                  { id: payee.id, favorite: e.target.checked },
                ])
              }
              className="size-4 accent-[var(--color-primary)]"
            />
          </label>
        </InspectorCard>
      )}
      <InspectorCard
        title={t('Rules')}
        right={
          <Button
            size="xs"
            icon={<CirclePlus className="size-3.5" />}
            onClick={() => setEditing('new')}
          >
            <Trans>Create rule</Trans>
          </Button>
        }
      >
        {rules.length === 0 ? (
          <p className="text-[13px] text-ink-muted">
            <Trans>No rules use this payee yet.</Trans>
          </p>
        ) : (
          <ul className="space-y-2">
            {rules.map(rule => (
              <li key={rule.id}>
                <button
                  type="button"
                  onClick={() => setEditing(rule)}
                  className="w-full rounded-lg bg-surface p-2 text-left text-[12px] hover:bg-surface-2"
                >
                  {rule.conditions
                    .map(c => conditionText(c, names))
                    .join(' · ')}{' '}
                  → {rule.actions.map(a => actionText(a, names)).join(' · ')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </InspectorCard>
      {!isTransfer && <PayeeLocationsCard payeeId={payee.id} />}
      {!isTransfer && (
        <Button
          variant="danger"
          onClick={() => actions.remove.mutate([payee.id])}
        >
          <Trans>Delete payee</Trans>
        </Button>
      )}
      <RuleEditorDialog
        rule={editing === 'new' ? null : editing}
        opened={editing != null}
        onClose={() => setEditing(null)}
        defaults={
          {
            conditions: [
              { field: 'payee', op: 'is', value: payee.id, type: 'id' },
            ],
            actions: [{ op: 'set', field: 'category', value: null }],
          } as never
        }
      />
    </div>
  );
}
