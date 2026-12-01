import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';
import { Tooltip } from '#components/ui/Tooltip';
import { FormulaInput } from '#features/formula/FormulaInput';

import { RuleValueInput } from './RuleValueInput';

export type ActionOptions = {
  splitIndex?: number;
  method?: string;
  template?: string;
  formula?: string;
};
export type EditableAction = {
  op: string;
  field?: string;
  value: unknown;
  options?: ActionOptions;
};

// Ids, so formulas/templates make no sense here (same rule as Actual).
const ID_FIELDS = ['payee', 'category', 'account'];

/**
 * Value editor for a "set" action: a plain value, a formula (ƒ, flag
 * `formulaMode`) or a deprecated Handlebars template ({}, flag
 * `actionTemplating`). Like Actual, an action that already uses a formula or
 * template can always be switched back even with the flag off.
 */
export function ActionValueEditor<A extends EditableAction>({
  action,
  onChange,
}: {
  action: A;
  onChange: (next: A) => void;
}) {
  const { t } = useTranslation();
  // Formulas are always available. Handlebars templating is deprecated in
  // Actual: existing templates stay editable and can be switched off, but
  // new ones can't be started.
  const templated = action.options?.template !== undefined;
  const hasFormula = action.options?.formula !== undefined;
  const canToggle =
    action.op === 'set' && !ID_FIELDS.includes(action.field ?? '');
  const setOptions = (patch: ActionOptions) =>
    onChange({ ...action, options: { ...action.options, ...patch } });
  const toggle = (on: boolean, kind: 'formula' | 'template') => (
    <Tooltip
      label={
        kind === 'formula'
          ? on
            ? t('Disable formula')
            : t('Enable formula')
          : on
            ? t('Disable templating')
            : t('Enable templating')
      }
    >
      <button
        type="button"

        aria-label={
          kind === 'formula'
            ? on
              ? t('Disable formula')
              : t('Enable formula')
            : on
              ? t('Disable templating')
              : t('Enable templating')
        }
        aria-pressed={on}
        disabled={kind === 'formula' ? templated : hasFormula}
        onClick={() =>
          kind === 'formula'
            ? setOptions({
                formula: on
                  ? undefined
                  : action.options?.formula ||
                    (typeof action.value === 'string' && action.value) ||
                    '=',
              })
            : setOptions({ template: on ? undefined : '' })
        }
        className={cn(
          'h-8 shrink-0 rounded-lg px-2 text-[13px] font-bold disabled:opacity-40',
          kind === 'formula' ? 'font-serif' : 'font-mono text-[12px]',
          on ? 'bg-primary text-white' : 'bg-primary-soft text-primary',
        )}
      >
        {kind === 'formula' ? 'ƒ' : '{}'}
      </button>
    </Tooltip>
  );
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="flex min-w-0 gap-1">
        {hasFormula ? (
          <FormulaInput
            ariaLabel={t('Formula')}
            value={action.options?.formula ?? ''}
            onChange={formula => setOptions({ formula })}
          />
        ) : templated ? (
          <input
            aria-label={t('Template')}
            placeholder="{{payee_name}} …"
            value={action.options?.template ?? ''}
            onChange={e => setOptions({ template: e.target.value })}
            className={cn(
              inputClass,
              'h-8 min-w-0 flex-1 px-2 font-mono text-[13px]',
            )}
          />
        ) : (
          <span className="min-w-0 flex-1">
            <RuleValueInput
              field={action.op === 'set' ? (action.field ?? 'notes') : 'notes'}
              op="is"
              value={action.value}
              onChange={value => onChange({ ...action, value })}
            />
          </span>
        )}
        {canToggle && toggle(hasFormula, 'formula')}
        {canToggle && templated && toggle(templated, 'template')}
      </span>
      {templated && (
        <span className="text-[12px] text-warning">
          <Trans>
            Templating is deprecated and will be removed in a future release.
            Switch this action to a formula instead.
          </Trans>
        </span>
      )}
    </span>
  );
}
