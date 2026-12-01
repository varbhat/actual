import { Trans, useTranslation } from 'react-i18next';

import type {
  ByTemplate,
  SpendTemplate,
} from '@actual-app/core/types/models/templates';

import { Field } from '#components/ui/Field';
import { inputClass } from '#components/ui/inputClass';
import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { AmountField } from '#features/automations/AmountField';
import { IntField } from '#features/automations/IntField';
import { SelectField } from '#features/automations/SelectField';

const check = 'size-4 accent-[var(--color-primary)]';

/** "Save up by a month" (by), optionally repeating and spending early (spend). */
export function BySaveAutomation({
  template,
  dispatch,
}: {
  template: ByTemplate | SpendTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  const repeats = !!template.repeat;
  const spendDown = template.type === 'spend';
  const fromMonth = template.type === 'spend' ? template.from : '';
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <AmountField
          label={t('Total amount')}
          value={template.amount}
          onChange={amount =>
            dispatch(updateTemplate({ type: template.type, amount }))
          }
        />
        <Field label={t('Target month')}>
          <input
            type="month"
            className={inputClass}
            value={template.month ?? ''}
            onChange={e =>
              dispatch(
                updateTemplate({ type: template.type, month: e.target.value }),
              )
            }
          />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-[13px]">
        <input
          type="checkbox"
          className={check}
          checked={repeats}
          onChange={e =>
            dispatch(
              updateTemplate(
                e.target.checked
                  ? {
                      type: template.type,
                      annual: false,
                      repeat: template.repeat ?? 1,
                    }
                  : {
                      type: template.type,
                      annual: undefined,
                      repeat: undefined,
                    },
              ),
            )
          }
        />
        <Trans>Repeats</Trans>
      </label>
      {repeats && (
        <div className="grid gap-3 sm:grid-cols-2">
          <IntField
            label={t('Repeat every')}
            value={template.repeat ?? 1}
            onChange={repeat =>
              dispatch(updateTemplate({ type: template.type, repeat }))
            }
          />
          <SelectField
            label={t('Period')}
            value={template.annual ? 'year' : 'month'}
            options={[
              ['month', t('Months')],
              ['year', t('Years')],
            ]}
            onChange={v =>
              dispatch(
                updateTemplate({ type: template.type, annual: v === 'year' }),
              )
            }
          />
        </div>
      )}
      <label className="flex items-start gap-2 text-[13px]">
        <input
          type="checkbox"
          className={`${check} mt-0.5`}
          checked={spendDown}
          onChange={e =>
            dispatch(
              updateTemplate(
                e.target.checked
                  ? { type: 'spend', from: fromMonth || template.month }
                  : { type: 'by' },
              ),
            )
          }
        />
        <span>
          <Trans>Allow early spending</Trans>
          <span className="block text-[12px] text-ink-muted">
            <Trans>
              Without this, spending before the target month leaves a gap that
              the next month's contribution has to make up. Turn this on to tell
              Actual spending is expected from a chosen month onwards, so it
              doesn't budget more to recover the shortfall.
            </Trans>{' '}
            <em>
              <Trans>
                Example: budget for Christmas presents by December, with
                shopping starting in March.
              </Trans>
            </em>
          </span>
        </span>
      </label>
      {spendDown && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('Start spending in')}>
            <input
              type="month"
              className={inputClass}
              value={fromMonth ?? ''}
              onChange={e =>
                dispatch(
                  updateTemplate({ type: 'spend', from: e.target.value }),
                )
              }
            />
          </Field>
        </div>
      )}
    </div>
  );
}
