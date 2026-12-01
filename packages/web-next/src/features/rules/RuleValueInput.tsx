import { useTranslation } from 'react-i18next';

// Value editor for a rule condition/action, chosen by field type.
import { FIELD_TYPES } from '@actual-app/core/shared/rules';
import type { FieldValueTypes } from '@actual-app/core/types/models';

import { AccountPicker } from '#components/pickers/AccountPicker';
import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { ComboboxField } from '#components/pickers/Combobox';
import { PayeePicker } from '#components/pickers/PayeePicker';
import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { inputClass } from '#components/ui/inputClass';
import { useCategories } from '#lib/data';
import { formatMoneyForEdit, parseMoney } from '#lib/format';

import { isRecurConfig } from './conditionFields';
import { RecurringValueInput } from './RecurringValueInput';

export function RuleValueInput({
  field,
  op,
  value,
  onChange,
}: {
  field: string;
  op: string;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const { t } = useTranslation();
  const { data: cats } = useCategories();
  const type = FIELD_TYPES.get(field as keyof FieldValueTypes) ?? 'string';
  const cls = cn(inputClass, 'h-8 px-2 text-[13px]');
  if (op === 'onBudget' || op === 'offBudget') return null;
  // Recurring dates (from schedules) get the recurrence editor.
  if (isRecurConfig(value)) {
    return <RecurringValueInput value={value} onChange={onChange} />;
  }

  if (op === 'isbetween') {
    const v = (value as { num1?: unknown; num2?: unknown }) ?? {};
    const one = (k: 'num1' | 'num2') => (
      <input
        key={k}
        type={type === 'date' ? 'date' : 'text'}
        className={cls}
        value={
          type === 'number'
            ? v[k] != null
              ? formatMoneyForEdit(Number(v[k]))
              : ''
            : String(v[k] ?? '')
        }
        onChange={e =>
          onChange({
            ...v,
            [k]:
              type === 'number' ? parseMoney(e.target.value) : e.target.value,
          })
        }
      />
    );
    return (
      <div className="flex items-center gap-1.5">
        {one('num1')}
        <span className="text-ink-muted">{t('and')}</span>
        {one('num2')}
      </div>
    );
  }

  const multi = op === 'oneOf' || op === 'notOneOf';
  if (
    type === 'id' &&
    !multi &&
    !['contains', 'doesNotContain', 'matches'].includes(op)
  ) {
    const v = (value as string | null) ?? null;
    if (field === 'payee') return <PayeePicker value={v} onChange={onChange} />;
    if (field === 'account') {
      return <AccountPicker value={v} onChange={onChange} />;
    }
    if (field === 'category') {
      return <CategoryPicker value={v} onChange={onChange} includeIncome />;
    }
    if (field === 'category_group') {
      return (
        <ComboboxField
          options={(cats?.grouped ?? []).map(g => ({
            value: g.id,
            label: g.name,
          }))}
          value={v}
          onChange={x => onChange(x)}
          placeholder={t('Category group')}
        />
      );
    }
  }
  if (type === 'id' && multi) {
    const list = (Array.isArray(value) ? value : []) as string[];
    const Picker =
      field === 'payee'
        ? PayeePicker
        : field === 'account'
          ? AccountPicker
          : CategoryPicker;
    return (
      <div className="space-y-1">
        {list.map((id, i) => (
          <div key={i} className="flex items-center gap-1">
            <Picker
              value={id}
              onChange={(x: string | null) =>
                onChange(list.map((y, j) => (j === i ? x : y)).filter(Boolean))
              }
            />
            <button
              type="button"
              aria-label={t('Remove')}
              className="px-1 text-ink-muted hover:text-danger"
              onClick={() => onChange(list.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </div>
        ))}
        <Picker
          value={null}
          onChange={(x: string | null) => x && onChange([...list, x])}
        />
      </div>
    );
  }
  if (type === 'boolean') {
    return (
      <select
        className={cls}
        value={value ? 'true' : 'false'}
        onChange={e => onChange(e.target.value === 'true')}
      >
        <option value="true">{t('true')}</option>
        <option value="false">{t('false')}</option>
      </select>
    );
  }
  if (type === 'number') {
    return (
      <input
        className={cn(cls, 'text-right tabular-nums')}
        inputMode="decimal"
        defaultValue={value != null ? formatMoneyForEdit(Number(value)) : ''}
        onBlur={e => onChange(parseMoney(e.target.value) ?? 0)}
      />
    );
  }
  if (type === 'date') {
    return (
      <DateInput
        className={cls}
        value={typeof value === 'string' ? value : ''}
        onChange={v => onChange(v)}
      />
    );
  }
  if (multi) {
    return (
      <input
        className={cls}
        placeholder={t('Comma-separated values')}
        value={Array.isArray(value) ? value.join(', ') : ''}
        onChange={e =>
          onChange(
            e.target.value
              .split(',')
              .map(s => s.trim())
              .filter(Boolean),
          )
        }
      />
    );
  }
  return (
    <input
      className={cls}
      value={String(value ?? '')}
      onChange={e => onChange(e.target.value)}
    />
  );
}
