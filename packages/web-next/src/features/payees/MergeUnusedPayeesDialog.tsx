import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { PayeeEntity, RuleEntity } from '@actual-app/core/types/models';
import type { TransObjectLiteral } from '@actual-app/core/types/util';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { RuleEditorDialog } from '#features/rules/RuleEditorDialog';
import { listen, send } from '#lib/backend';

type Prompt = { orphans: PayeeEntity[]; target: PayeeEntity };

/**
 * When a transaction edit leaves payees unused (`orphaned-payees`), offer to
 * merge them into the payee they were changed to, optionally with a rename
 * rule (desktop's MergeUnusedPayeesModal).
 */
export function MergeUnusedPayeesDialog() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [createRule, setCreateRule] = useState(true);
  const [ruleToEdit, setRuleToEdit] = useState<RuleEntity | null>(null);
  useEffect(
    () =>
      listen('orphaned-payees', async ({ orphanedIds, updatedPayeeIds }) => {
        // Snapshot names now: merging deletes the orphans.
        const all = (await send('payees-get')) as PayeeEntity[];
        const target = all.find(p => p.id === updatedPayeeIds[0]);
        const orphans = all.filter(p => orphanedIds.includes(p.id));
        if (target && orphans.length > 0) {
          setCreateRule(true);
          setPrompt({ orphans, target });
        }
      }),
    [],
  );
  const merge = async (editRule: boolean) => {
    if (!prompt) return;
    const { orphans, target } = prompt;
    setPrompt(null);
    await send('payees-merge', {
      targetId: target.id,
      mergeIds: orphans.map(p => p.id),
    });
    if (createRule) {
      const ruleId = await send('rule-add-payee-rename', {
        fromNames: orphans.map(p => p.name),
        to: target.id,
      });
      if (editRule && ruleId) {
        const rule = (await send('rule-get', {
          id: ruleId,
        })) as RuleEntity | null;
        if (rule) setRuleToEdit(rule);
      }
    }
    await queryClient.invalidateQueries();
  };
  const strong = 'font-semibold text-success';
  return (
    <>
      <Dialog
        opened={!!prompt}
        onClose={() => setPrompt(null)}
        title={t('Merge unused payees?')}
        footer={
          <>
            <Button onClick={() => setPrompt(null)}>
              <Trans>Do nothing</Trans>
            </Button>
            {createRule && (
              <Button onClick={() => void merge(true)}>
                <Trans>Merge and edit rule</Trans>
              </Button>
            )}
            <Button variant="primary" onClick={() => void merge(false)}>
              <Trans>Merge</Trans>
            </Button>
          </>
        }
      >
        {prompt && (
          <div className="space-y-3 text-[14px]">
            {prompt.orphans.length === 1 ? (
              <p>
                <Trans>
                  The payee{' '}
                  <span className={strong}>
                    {
                      {
                        previousPayee: prompt.orphans[0].name,
                      } as TransObjectLiteral
                    }
                  </span>{' '}
                  is not used by transactions any more. Would you like to merge
                  it with{' '}
                  <span className={strong}>
                    {{ payee: prompt.target.name } as TransObjectLiteral}
                  </span>
                  ?
                </Trans>
              </p>
            ) : (
              <>
                <p>
                  <Trans>
                    The following payees are not used by transactions any more.
                    Would you like to merge them with{' '}
                    <span className={strong}>
                      {
                        {
                          payee: prompt.target.name,
                        } as TransObjectLiteral
                      }
                    </span>
                    ?
                  </Trans>
                </p>
                <ul className="max-h-36 list-disc overflow-y-auto pl-5">
                  {prompt.orphans.map(p => (
                    <li key={p.id} className={strong}>
                      {p.name}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="rounded-lg bg-surface p-3 text-[13px] text-ink-muted">
              <Trans>
                Merging will remove the payee and transfer any existing rules to
                the new payee. If checked below, a rule will be created to do
                this rename while importing transactions.
              </Trans>
            </p>
            <label className="flex items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={createRule}
                onChange={e => setCreateRule(e.target.checked)}
                className="size-4 accent-[var(--color-primary)]"
              />
              <Trans>Automatically rename these payees in the future</Trans>
            </label>
          </div>
        )}
      </Dialog>
      <RuleEditorDialog
        rule={ruleToEdit}
        opened={!!ruleToEdit}
        onClose={() => setRuleToEdit(null)}
      />
    </>
  );
}
