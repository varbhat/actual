import { useTranslation } from 'react-i18next';

import type { PeriodicTemplate } from '@actual-app/core/types/models/templates';

import { DateInput } from '#components/ui/DateInput';
import { Field } from '#components/ui/Field';
import { inputClass } from '#components/ui/inputClass';
import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { AmountField } from '#features/automations/AmountField';
import { IntField } from '#features/automations/IntField';
import { SelectField } from '#features/automations/SelectField';

type PeriodUnit = 'day' | 'week' | 'month' | 'year';

export function FixedAutomation({
  template,
  dispatch,
}: {
  template: PeriodicTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  const periodUnit = (template.period?.period ?? 'month') as PeriodUnit;
  const periodAmount = template.period?.amount ?? 1;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <AmountField
        label={t('Amount')}
        value={template.amount}
        onChange={amount =>
          dispatch(updateTemplate({ type: 'periodic', amount }))
        }
      />
      <IntField
        label={t('Every')}
        value={periodAmount}
        onChange={amount =>
          dispatch(
            updateTemplate({
              type: 'periodic',
              period: { period: periodUnit, amount },
            }),
          )
        }
      />
      <SelectField
        label={t('Period')}
        value={periodUnit}
        options={[
          ['day', t('days')],
          ['week', t('weeks')],
          ['month', t('months')],
          ['year', t('years')],
        ]}
        onChange={period =>
          dispatch(
            updateTemplate({
              type: 'periodic',
              period: { period, amount: periodAmount },
            }),
          )
        }
      />
      <Field label={t('Starting')}>
        <DateInput
          className={inputClass}
          value={template.starting ?? ''}
          onChange={v =>
            dispatch(updateTemplate({ type: 'periodic', starting: v }))
          }
        />
      </Field>
    </div>
  );
}
