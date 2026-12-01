import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Create / edit a rule: stage, all/any conditions, actions. Validated by
// loot-core (`rule-validate`) before saving (`rule-add` / `rule-update`).
import { FIELD_TYPES } from '@actual-app/core/shared/rules';
import type {
  FieldValueTypes,
  NewRuleEntity,
  RuleActionEntity,
  RuleConditionEntity,
  RuleEntity,
} from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';
import { CircleMinus, CirclePlus } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { Dialog } from '#components/ui/Dialog';
import { inputClass } from '#components/ui/inputClass';
import { Segmented } from '#components/ui/Segmented';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';
import { friendlyOp, mapField } from '#lib/rule-names';

import { ActionValueEditor } from './ActionValueEditor';
import type { ActionOptions } from './ActionValueEditor';
import {
  changeConditionField,
  changeConditionOp,
  CONDITION_FIELD_KEYS,
  conditionFieldKey,
  conditionOps,
} from './conditionFields';
import type { EditableCondition } from './conditionFields';
import { RulePreview } from './RulePreview';
import { RuleSplits } from './RuleSplits';
import { RuleValueInput } from './RuleValueInput';

const ACTION_FIELDS = [
  'payee',
  'payee_name',
  'category',
  'notes',
  'cleared',
  'account',
  'date',
  'amount',
] as const;

type Cond = EditableCondition;
type Act = {
  op: RuleActionEntity['op'];
  field?: string;
  value: unknown;
  options?: ActionOptions;
};
const inSplit = (a: Act) =>
  a.op === 'set-split-amount' || (a.options?.splitIndex ?? 0) > 0;

export function RuleEditorDialog({
  rule,
  opened,
  onClose,
  defaults,
}: {
  rule: RuleEntity | null;
  opened: boolean;
  onClose: () => void;
  /** Pre-filled conditions for "Create rule" from a payee. */
  defaults?: Partial<NewRuleEntity>;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<NewRuleEntity['stage']>(null);
  const [conditionsOp, setConditionsOp] = useState<'and' | 'or'>('and');
  const [conditions, setConditions] = useState<Cond[]>([]);
  const [actions, setActions] = useState<Act[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!opened) return;
    const src = rule ?? defaults;
    setStage(src?.stage ?? null);
    setConditionsOp(src?.conditionsOp ?? 'and');
    setConditions(
      (src?.conditions as Cond[] | undefined) ?? [
        { field: 'payee', op: 'is', value: null },
      ],
    );
    setActions(
      (src?.actions as Act[] | undefined) ?? [
        { op: 'set', field: 'category', value: null },
      ],
    );
    setError(null);
  }, [opened, rule, defaults]);

  const save = async () => {
    const payload = {
      ...(rule ? { id: rule.id } : {}),
      stage,
      conditionsOp,
      conditions: conditions.map(c => ({
        ...c,
        type: FIELD_TYPES.get(c.field as keyof FieldValueTypes),
      })),
      actions: actions.map(a =>
        a.op === 'set'
          ? { ...a, type: FIELD_TYPES.get(a.field as keyof FieldValueTypes) }
          : a.op === 'set-split-amount'
            ? { op: a.op, value: a.value, options: a.options }
            : { op: a.op, value: a.value },
      ),
    } as unknown as RuleEntity;
    const validation = (await send('rule-validate', payload)) as {
      error: unknown;
    };
    if (validation?.error) {
      setError(
        t(
          'This rule is not valid. Check that every condition and action has a value.',
        ),
      );
      return;
    }
    if (rule) await send('rule-update', payload);
    else await send('rule-add', payload);
    await queryClient.invalidateQueries({ queryKey: ['rules'] });
    toast(rule ? t('Rule saved') : t('Rule created'), { tone: 'success' });
    onClose();
  };

  const select = cn(inputClass, 'h-8 px-2 text-[13px]');
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={rule ? t('Edit rule') : t('Create rule')}
      size={760}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button variant="primary" onClick={() => void save()}>
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-5 text-[13px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">
            <Trans>Stage of rule:</Trans>
          </span>
          <Segmented
            value={stage ?? 'default'}
            onChange={s => setStage(s === 'default' ? null : s)}
            label={t('Stage of rule')}
            options={[
              { value: 'pre', label: t('Pre') },
              { value: 'default', label: t('Default') },
              { value: 'post', label: t('Post') },
            ]}
          />
        </div>

        <section className="space-y-2 rounded-xl bg-surface p-4">
          <div className="flex items-center gap-2">
            <Trans>If</Trans>
            <select
              className={cn(select, 'w-auto')}
              value={conditionsOp}
              onChange={e => setConditionsOp(e.target.value as 'and' | 'or')}
            >
              <option value="and">{t('all')}</option>
              <option value="or">{t('any')}</option>
            </select>
            {t('of these conditions match:')}
          </div>
          {conditions.map((c, i) => (
            <div
              key={i}
              className="grid grid-cols-[150px_150px_1fr_28px] items-start gap-2"
            >
              <select
                className={select}
                value={conditionFieldKey(c)}
                onChange={e =>
                  setConditions(
                    conditions.map((x, j) =>
                      j === i ? changeConditionField(x, e.target.value) : x,
                    ),
                  )
                }
              >
                {CONDITION_FIELD_KEYS.map(f => (
                  <option key={f} value={f}>
                    {f === 'amount-inflow'
                      ? mapField('amount', { inflow: true })
                      : f === 'amount-outflow'
                        ? mapField('amount', { outflow: true })
                        : mapField(f)}
                  </option>
                ))}
              </select>
              <select
                className={select}
                value={c.op}
                onChange={e =>
                  setConditions(
                    conditions.map((x, j) =>
                      j === i ? changeConditionOp(x, e.target.value) : x,
                    ),
                  )
                }
              >
                {conditionOps(c).map(op => (
                  <option key={op} value={op}>
                    {friendlyOp(op)}
                  </option>
                ))}
              </select>
              <RuleValueInput
                field={c.field}
                op={c.op}
                value={c.value}
                onChange={v =>
                  setConditions(
                    conditions.map((x, j) =>
                      j === i ? { ...x, value: v } : x,
                    ),
                  )
                }
              />
              <button
                type="button"
                aria-label={t('Remove condition')}
                onClick={() =>
                  setConditions(conditions.filter((_, j) => j !== i))
                }
                className="mt-1.5 text-primary hover:text-danger"
              >
                <CircleMinus className="size-4" />
              </button>
            </div>
          ))}
          <Button
            variant="ghost"
            size="xs"
            icon={<CirclePlus className="size-3.5" />}
            onClick={() =>
              setConditions([
                ...conditions,
                { field: 'payee', op: 'is', value: null },
              ])
            }
          >
            <Trans>Add condition</Trans>
          </Button>
        </section>

        <section className="space-y-2 rounded-xl bg-surface p-4">
          <div className="font-semibold">
            <Trans>Then apply these actions:</Trans>
          </div>
          {actions.map((a, i) =>
            inSplit(a) ? null : (
              <div
                key={i}
                className="grid grid-cols-[150px_150px_1fr_28px] items-start gap-2"
              >
                <select
                  className={select}
                  value={a.op}
                  onChange={e => {
                    const op = e.target.value as Act['op'];
                    setActions(
                      actions.map((x, j) =>
                        j === i
                          ? {
                              op,
                              field: op === 'set' ? 'category' : undefined,
                              value: op === 'delete-transaction' ? '' : null,
                            }
                          : x,
                      ),
                    );
                  }}
                >
                  <option value="set">{friendlyOp('set')}</option>
                  <option value="prepend-notes">
                    {friendlyOp('prepend-notes')}
                  </option>
                  <option value="append-notes">
                    {friendlyOp('append-notes')}
                  </option>
                  <option value="delete-transaction">
                    {friendlyOp('delete-transaction')}
                  </option>
                  {a.op === 'link-schedule' && (
                    <option value="link-schedule">
                      {friendlyOp('link-schedule')}
                    </option>
                  )}
                </select>
                {a.op === 'set' ? (
                  <select
                    className={select}
                    value={a.field}
                    onChange={e =>
                      setActions(
                        actions.map((x, j) =>
                          j === i
                            ? { ...x, field: e.target.value, value: null }
                            : x,
                        ),
                      )
                    }
                  >
                    {ACTION_FIELDS.map(f => (
                      <option key={f} value={f}>
                        {mapField(f)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div />
                )}
                {a.op === 'link-schedule' ? (
                  <div className="flex h-8 items-center rounded-lg bg-canvas px-2 text-ink-muted">
                    <Trans>Linked schedule (edit it from Schedules)</Trans>
                  </div>
                ) : a.op === 'delete-transaction' ? (
                  <div />
                ) : (
                  <ActionValueEditor
                    action={a}
                    onChange={next =>
                      setActions(actions.map((x, j) => (j === i ? next : x)))
                    }
                  />
                )}
                <button
                  type="button"
                  aria-label={t('Remove action')}
                  onClick={() => setActions(actions.filter((_, j) => j !== i))}
                  className="mt-1.5 text-primary hover:text-danger"
                >
                  <CircleMinus className="size-4" />
                </button>
              </div>
            ),
          )}
          <Button
            variant="ghost"
            size="xs"
            icon={<CirclePlus className="size-3.5" />}
            onClick={() =>
              setActions([
                ...actions,
                { op: 'set', field: 'category', value: null },
              ])
            }
          >
            <Trans>Add action</Trans>
          </Button>
          <RuleSplits
            actions={actions}
            onChange={next => setActions(next as Act[])}
          />
        </section>
        <RulePreview
          conditions={conditions as RuleConditionEntity[]}
          conditionsOp={conditionsOp}
          actions={
            actions.filter(
              a => a.op === 'set' || a.value != null,
            ) as RuleActionEntity[]
          }
        />
        {error && (
          <p className="rounded-lg bg-danger-soft p-2 text-danger">{error}</p>
        )}
      </div>
    </Dialog>
  );
}
