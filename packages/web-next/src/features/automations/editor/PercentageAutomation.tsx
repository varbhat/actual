import { Trans, useTranslation } from 'react-i18next';

import type { CategoryGroupEntity } from '@actual-app/core/types/models';
import type { PercentageTemplate } from '@actual-app/core/types/models/templates';

import { cn } from '#components/ui/cn';
import { Field } from '#components/ui/Field';
import { inputClass } from '#components/ui/inputClass';
import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { SelectField } from '#features/automations/SelectField';

export function PercentageAutomation({
  template,
  dispatch,
  categories,
}: {
  template: PercentageTemplate;
  dispatch: (a: Action) => void;
  categories: CategoryGroupEntity[];
}) {
  const { t } = useTranslation();
  // "Available funds" has no last-month value (as in Actual).
  const groups = template.previous
    ? categories.map(g => ({
        ...g,
        categories: g.categories?.filter(c => c.id !== 'available funds'),
      }))
    : categories;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t('Category')}>
        <select
          className={cn(inputClass, 'pr-7')}
          value={template.category ?? ''}
          onChange={e =>
            dispatch(
              updateTemplate({ type: 'percentage', category: e.target.value }),
            )
          }
        >
          {!template.category && (
            <option value="">
              <Trans>Select a category</Trans>
            </option>
          )}
          {groups.map(g => (
            <optgroup key={g.id || g.name} label={g.name}>
              {(g.categories ?? []).map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>
      <Field label={t('Percentage')}>
        <span className="relative block">
          <input
            type="number"
            min={0}
            step="any"
            value={template.percent}
            onChange={e => {
              const n = Number(e.target.value);
              if (
                e.target.value.trim() !== '' &&
                Number.isFinite(n) &&
                n >= 0
              ) {
                dispatch(updateTemplate({ type: 'percentage', percent: n }));
              }
            }}
            className={cn(inputClass, 'pr-7 tabular-nums')}
          />
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[13px] text-ink-muted">
            %
          </span>
        </span>
      </Field>
      <SelectField
        label={t('Percentage of')}
        value={template.previous ? 'last' : 'this'}
        options={[
          ['this', t('This month')],
          ['last', t('Last month')],
        ]}
        onChange={v => {
          const previous = v === 'last';
          dispatch(
            updateTemplate({
              type: 'percentage',
              previous,
              ...(previous && template.category === 'available funds'
                ? { category: '' }
                : {}),
            }),
          );
        }}
      />
    </div>
  );
}
