import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { getValidOps } from '@actual-app/core/shared/rules';
import { titleFirst } from '@actual-app/core/shared/util';
import type {
  FieldValueTypes,
  RuleConditionEntity,
} from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';
import { RuleValueInput } from '#features/rules/RuleValueInput';
import { friendlyOp, mapField } from '#lib/rule-names';

export const FILTER_FIELDS = [
  'account',
  'payee',
  'category',
  'category_group',
  'date',
  'notes',
  'amount',
  'cleared',
  'reconciled',
  'imported_payee',
  'transfer',
] as const;

type Draft = {
  field: string;
  op: string;
  value: unknown;
  options?: SubfieldOptions;
};

type SubfieldOptions = {
  month?: boolean;
  year?: boolean;
  inflow?: boolean;
  outflow?: boolean;
};
type Subfield = 'plain' | keyof SubfieldOptions;

function subfieldOf(options: SubfieldOptions | undefined): Subfield {
  if (options?.month) return 'month';
  if (options?.year) return 'year';
  if (options?.inflow) return 'inflow';
  if (options?.outflow) return 'outflow';
  return 'plain';
}

/** Field / operator / value form used by the filter popover. */
export function ConditionEditor({
  initial,
  onApply,
  onCancel,
}: {
  initial?: RuleConditionEntity;
  onApply: (c: RuleConditionEntity) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [d, setD] = useState<Draft>(
    initial
      ? {
          field: initial.field,
          op: initial.op,
          value: initial.value,
          options: initial.options as SubfieldOptions | undefined,
        }
      : { field: 'category', op: 'is', value: null },
  );
  // Desktop's filter subfields: date → month / year, amount → inflow / outflow.
  const subfield = subfieldOf(d.options);
  const subfields: Array<[Subfield, string]> | null =
    d.field === 'date'
      ? [
          ['plain', t('Date')],
          ['month', t('Month')],
          ['year', t('Year')],
        ]
      : d.field === 'amount'
        ? [
            ['plain', t('Amount')],
            ['inflow', t('Amount (inflow)')],
            ['outflow', t('Amount (outflow)')],
          ]
        : null;
  // Ranges aren't offered on the subfields (desktop).
  const ops = getValidOps(d.field as keyof FieldValueTypes).filter(
    op => subfield === 'plain' || op !== 'isbetween',
  );
  const select = cn(inputClass, 'h-8 px-2 text-[13px]');
  return (
    <div className="w-[320px] space-y-2 text-[13px]">
      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label={t('Field')}
          className={select}
          value={d.field}
          onChange={e => {
            const field = e.target.value;
            setD({
              field,
              op: getValidOps(field as keyof FieldValueTypes)[0],
              value: null,
            });
          }}
        >
          {FILTER_FIELDS.map(f => (
            <option key={f} value={f}>
              {titleFirst(mapField(f))}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Operator')}
          className={select}
          value={d.op}
          onChange={e => setD({ ...d, op: e.target.value, value: null })}
        >
          {ops.map(op => (
            <option key={op} value={op}>
              {friendlyOp(op)}
            </option>
          ))}
        </select>
      </div>
      {subfields && (
        <select
          aria-label={t('Compare by')}
          className={select}
          value={subfield}
          onChange={e => {
            const next = e.target.value as Subfield;
            setD({
              ...d,
              op: next !== 'plain' && d.op === 'isbetween' ? 'is' : d.op,
              value: null,
              options: next === 'plain' ? undefined : { [next]: true },
            });
          }}
        >
          {subfields.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      )}
      {subfield === 'month' ? (
        <input
          type="month"
          aria-label={t('Month')}
          className={select}
          value={typeof d.value === 'string' ? d.value : ''}
          onChange={e => setD({ ...d, value: e.target.value })}
        />
      ) : subfield === 'year' ? (
        <input
          type="number"
          aria-label={t('Year')}
          min={1900}
          max={2999}
          className={select}
          value={typeof d.value === 'string' ? d.value : ''}
          onChange={e => setD({ ...d, value: e.target.value })}
        />
      ) : (
        <RuleValueInput
          field={d.field}
          op={d.op}
          value={d.value}
          onChange={value =>
            setD({
              ...d,
              // Inflow/outflow amounts are entered as positive numbers.
              value:
                subfield === 'inflow' || subfield === 'outflow'
                  ? Math.abs(Number(value))
                  : value,
            })
          }
        />
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button size="sm" onClick={onCancel}>
          <Trans>Cancel</Trans>
        </Button>
        <Button
          size="sm"
          variant="primary"
          disabled={(subfield === 'month' || subfield === 'year') && !d.value}
          onClick={() => onApply({ ...d } as RuleConditionEntity)}
        >
          <Trans>Apply</Trans>
        </Button>
      </div>
    </div>
  );
}
