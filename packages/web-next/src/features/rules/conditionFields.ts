// Condition field / op helpers for the rule editor, mirroring desktop's
// RuleEditor: "Amount (inflow)" / "Amount (outflow)" are pseudo-fields that
// map to `amount` with `options.inflow` / `options.outflow`, and recurring
// date values (from schedules) only allow `is` / `is approx`.
import { FIELD_TYPES, getValidOps } from '@actual-app/core/shared/rules';
import type {
  FieldValueTypes,
  RecurConfig,
  RuleConditionEntity,
} from '@actual-app/core/types/models';

export type EditableCondition = {
  field: string;
  op: string;
  value: unknown;
  options?: RuleConditionEntity['options'];
};

export const CONDITION_FIELD_KEYS = [
  'imported_payee',
  'payee',
  'account',
  'category',
  'category_group',
  'date',
  'notes',
  'amount',
  'amount-inflow',
  'amount-outflow',
  'cleared',
  'reconciled',
  'transfer',
] as const;

export type ConditionFieldKey = (typeof CONDITION_FIELD_KEYS)[number];

export function isRecurConfig(value: unknown): value is RecurConfig {
  return value != null && typeof value === 'object' && 'frequency' in value;
}

/** The field-select key for a condition (amount + inflow → "amount-inflow"). */
export function conditionFieldKey(c: EditableCondition): string {
  if (c.field === 'amount' && c.options?.inflow) return 'amount-inflow';
  if (c.field === 'amount' && c.options?.outflow) return 'amount-outflow';
  return c.field;
}

function fieldType(field: string) {
  return FIELD_TYPES.get(field as keyof FieldValueTypes);
}

/** Ops offered for a condition (desktop's ConditionsList rules). */
export function conditionOps(c: EditableCondition): string[] {
  if (fieldType(c.field) === 'date' && isRecurConfig(c.value)) {
    return ['is', 'isapprox'];
  }
  const ops: string[] = getValidOps(c.field as keyof FieldValueTypes);
  if (c.options?.inflow || c.options?.outflow) {
    return ops.filter(op => op !== 'isbetween');
  }
  return ops;
}

/** Change a condition's field, keeping op/value when the type allows it. */
export function changeConditionField(
  c: EditableCondition,
  key: string,
): EditableCondition {
  const next: EditableCondition =
    key === 'amount-inflow'
      ? { field: 'amount', op: '', value: null, options: { inflow: true } }
      : key === 'amount-outflow'
        ? { field: 'amount', op: '', value: null, options: { outflow: true } }
        : { field: key, op: '', value: null };
  const prevType = fieldType(c.field);
  const nextType = fieldType(next.field);
  const ops = conditionOps(next);
  if (
    (prevType === 'string' || prevType === 'number') &&
    prevType === nextType &&
    c.op !== 'isbetween' &&
    ops.includes(c.op)
  ) {
    return { ...next, op: c.op, value: c.value };
  }
  return { ...next, op: ops[0] ?? 'is' };
}

const LIST_OPS = ['oneOf', 'notOneOf'];

/** Change a condition's op, converting the value like desktop does. */
export function changeConditionOp(
  c: EditableCondition,
  op: string,
): EditableCondition {
  const wasList = LIST_OPS.includes(c.op);
  const isList = LIST_OPS.includes(op);
  if (!wasList && isList) {
    return { ...c, op, value: c.value != null ? [c.value] : [] };
  }
  if (wasList && !isList) {
    const list = Array.isArray(c.value) ? c.value : [];
    return { ...c, op, value: list.length > 0 ? list[0] : null };
  }
  if (c.op !== 'isbetween' && op === 'isbetween') {
    return { ...c, op, value: null };
  }
  if (c.op === 'isbetween' && op !== 'isbetween') {
    const v = c.value as { num1?: unknown } | null;
    return { ...c, op, value: v?.num1 ?? null };
  }
  return { ...c, op };
}
