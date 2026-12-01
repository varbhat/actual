// Human-readable summaries of rule conditions/actions for lists.
import type {
  RuleActionEntity,
  RuleConditionEntity,
} from '@actual-app/core/types/models';
import { t } from 'i18next';

import { formatMoney } from '#lib/format';
import { friendlyOp, mapField } from '#lib/rule-names';

import { isRecurConfig } from './conditionFields';
import { recurringText } from './recurringText';

export type NameLookups = {
  payee: (id: string) => string;
  category: (id: string) => string;
  account: (id: string) => string;
  group: (id: string) => string;
  /** ISO date (yyyy-MM-dd) in the budget's date format. */
  date?: (iso: string) => string;
};

export function valueText(
  field: string,
  value: unknown,
  names: NameLookups,
): string {
  if (value == null || value === '') return '—';
  if (Array.isArray(value)) {
    return value.map(v => valueText(field, v, names)).join(', ');
  }
  if (typeof value === 'object') {
    const v = value as { num1?: unknown; num2?: unknown };
    if ('num1' in v) {
      return `${valueText(field, v.num1, names)} – ${valueText(field, v.num2, names)}`;
    }
    if (isRecurConfig(value)) return recurringText(value, names.date);
    return JSON.stringify(value);
  }
  switch (field) {
    case 'payee':
      return names.payee(String(value));
    case 'category':
      return names.category(String(value));
    case 'account':
      return names.account(String(value));
    case 'category_group':
      return names.group(String(value));
    case 'amount':
      return formatMoney(Number(value));
    case 'date':
      return names.date && /^\d{4}-\d{2}-\d{2}$/.test(String(value))
        ? names.date(String(value))
        : String(value);
    default:
      return String(value);
  }
}

/** Ops that take no value ("account is on budget"), like desktop's FiltersMenu. */
export function isValuelessOp(op: string): boolean {
  return op === 'onBudget' || op === 'offBudget';
}

export function conditionText(c: RuleConditionEntity, names: NameLookups) {
  return `${mapField(c.field, c.options)} ${friendlyOp(c.op, c.type)} ${isValuelessOp(c.op) ? '' : valueText(c.field, c.value, names)}`.trim();
}

export function actionText(a: RuleActionEntity, names: NameLookups) {
  switch (a.op) {
    case 'set':
      // Same wording as desktop-client's ActionExpression.
      if (a.options?.formula) {
        return `${friendlyOp('set')} ${mapField(a.field)} ${t('to')} ${t('formula')} ${a.options.formula}`;
      }
      if (a.options?.template) {
        return `${friendlyOp('set')} ${mapField(a.field)} ${t('to')} ${t('template')} ${a.options.template}`;
      }
      return `${friendlyOp('set')} ${mapField(a.field)} ${valueText(a.field, a.value, names)}`;
    case 'set-split-amount':
      if (a.options?.method === 'formula') {
        return `${friendlyOp('set-split-amount')} ${t('based on a formula')} ${a.options.formula ?? ''}`;
      }
      return `${friendlyOp('set-split-amount')} ${a.value != null ? formatMoney(a.value) : ''}`;
    case 'link-schedule':
      return friendlyOp('link-schedule');
    case 'prepend-notes':
    case 'append-notes':
      return `${friendlyOp(a.op)} "${a.value}"`;
    case 'delete-transaction':
      return friendlyOp('delete-transaction');
    default:
      return '';
  }
}
