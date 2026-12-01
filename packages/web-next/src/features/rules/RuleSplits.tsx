import { Trans, useTranslation } from 'react-i18next';

// "Split into multiple transactions" in the rule editor: each split has an
// amount method (set-split-amount) and its own set actions (options.splitIndex).
import { CircleMinus, CirclePlus } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';
import { FormulaInput } from '#features/formula/FormulaInput';
import { mapField } from '#lib/rule-names';

import { ActionValueEditor } from './ActionValueEditor';
import type { ActionOptions } from './ActionValueEditor';

export type SplitAct = {
  op: string;
  field?: string;
  value: unknown;
  options?: ActionOptions;
};

const SPLIT_FIELDS = ['category', 'payee', 'notes'] as const;
const METHODS = [
  'fixed-amount',
  'fixed-percent',
  'formula',
  'remainder',
] as const;

export function RuleSplits({
  actions,
  onChange,
}: {
  actions: SplitAct[];
  onChange: (next: SplitAct[]) => void;
}) {
  const { t } = useTranslation();
  const select = cn(inputClass, 'h-8 px-2 text-[13px]');
  const methodLabels: Record<(typeof METHODS)[number], string> = {
    'fixed-amount': t('a fixed amount'),
    'fixed-percent': t('a fixed percent of the remainder'),
    formula: t('based on a formula'),
    remainder: t('an equal portion of the remainder'),
  };
  const splitIndexes = [
    ...new Set(
      actions
        .filter(a => (a.options?.splitIndex ?? 0) > 0)
        .map(a => a.options!.splitIndex!),
    ),
  ].sort((a, b) => a - b);
  const update = (i: number, patch: Partial<SplitAct>) =>
    onChange(actions.map((a, j) => (j === i ? { ...a, ...patch } : a)));
  const addSplit = () => {
    const next = (splitIndexes.at(-1) ?? 0) + 1;
    onChange([
      ...actions,
      {
        op: 'set-split-amount',
        value: null,
        options: { splitIndex: next, method: 'remainder' },
      },
      {
        op: 'set',
        field: 'category',
        value: null,
        options: { splitIndex: next },
      },
    ]);
  };
  return (
    <div className="space-y-3">
      {splitIndexes.map((si, n) => {
        const amountIdx = actions.findIndex(
          a => a.op === 'set-split-amount' && a.options?.splitIndex === si,
        );
        const amount = actions[amountIdx];
        const method = (amount?.options?.method ??
          'remainder') as (typeof METHODS)[number];
        return (
          <div
            key={si}
            className="space-y-2 rounded-lg border border-line bg-canvas p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">
                {t('Split {{n}}', { n: n + 1 })}
              </span>
              <span className="text-ink-muted">
                <Trans>gets</Trans>
              </span>
              <select
                className={cn(select, 'w-auto')}
                value={method}
                onChange={e =>
                  update(amountIdx, {
                    value: null,
                    options: { splitIndex: si, method: e.target.value },
                  })
                }
              >
                {METHODS.map(m => (
                  <option key={m} value={m}>
                    {methodLabels[m]}
                  </option>
                ))}
              </select>
              {method === 'formula' && (
                <FormulaInput
                  ariaLabel={t('Split amount formula')}
                  value={amount?.options?.formula ?? '='}
                  onChange={formula =>
                    update(amountIdx, {
                      options: {
                        ...amount?.options,
                        splitIndex: si,
                        method: 'formula',
                        formula,
                      },
                    })
                  }
                />
              )}
              {method !== 'remainder' && method !== 'formula' && (
                <input
                  inputMode="decimal"
                  aria-label={
                    method === 'fixed-percent' ? t('Percent') : t('Amount')
                  }
                  className={cn(select, 'w-28 text-right')}
                  value={
                    amount?.value == null
                      ? ''
                      : method === 'fixed-percent'
                        ? String(amount.value)
                        : (Number(amount.value) / 100).toFixed(2)
                  }
                  onChange={e => {
                    const n = parseFloat(e.target.value);
                    update(amountIdx, {
                      value: Number.isNaN(n)
                        ? null
                        : method === 'fixed-percent'
                          ? n
                          : Math.round(n * 100),
                    });
                  }}
                />
              )}
              <button
                type="button"
                onClick={() =>
                  onChange(actions.filter(a => a.options?.splitIndex !== si))
                }
                className="ml-auto text-[12px] font-semibold text-danger"
              >
                <Trans>Delete split</Trans>
              </button>
            </div>
            {actions.map((a, i) =>
              a.op === 'set' && a.options?.splitIndex === si ? (
                <div
                  key={i}
                  className="grid grid-cols-[150px_1fr_28px] items-start gap-2"
                >
                  <select
                    className={select}
                    value={a.field}
                    onChange={e =>
                      update(i, { field: e.target.value, value: null })
                    }
                  >
                    {SPLIT_FIELDS.map(f => (
                      <option key={f} value={f}>
                        {mapField(f)}
                      </option>
                    ))}
                  </select>
                  <ActionValueEditor
                    action={{ ...a, field: a.field ?? 'category' }}
                    onChange={next => update(i, next)}
                  />
                  <button
                    type="button"
                    aria-label={t('Remove action')}
                    onClick={() => onChange(actions.filter((_, j) => j !== i))}
                    className="mt-1.5 text-primary hover:text-danger"
                  >
                    <CircleMinus className="size-4" />
                  </button>
                </div>
              ) : null,
            )}
            <Button
              variant="ghost"
              size="xs"
              icon={<CirclePlus className="size-3.5" />}
              onClick={() =>
                onChange([
                  ...actions,
                  {
                    op: 'set',
                    field: 'notes',
                    value: null,
                    options: { splitIndex: si },
                  },
                ])
              }
            >
              <Trans>Add action to split</Trans>
            </Button>
          </div>
        );
      })}
      <Button
        variant="ghost"
        size="xs"
        icon={<CirclePlus className="size-3.5" />}
        onClick={addSplit}
      >
        {splitIndexes.length ? (
          <Trans>Add another split</Trans>
        ) : (
          <Trans>Split into multiple transactions</Trans>
        )}
      </Button>
    </div>
  );
}
