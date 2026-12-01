import { useTranslation } from 'react-i18next';

import type {
  AverageTemplate,
  ScheduleTemplate,
  WeeklyAverageTemplate,
} from '@actual-app/core/types/models/templates';

import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { AmountField } from '#features/automations/AmountField';
import { IntField } from '#features/automations/IntField';
import { SelectField } from '#features/automations/SelectField';

type AdjustableTemplate =
  | ScheduleTemplate
  | AverageTemplate
  | WeeklyAverageTemplate;
type AdjustmentType = 'percent' | 'fixed';
const DEFAULT_MAGNITUDE = 10;
const MAX_PERCENT = 1000;

/**
 * Optional increase/decrease on schedule and average templates (desktop's
 * AmountAdjustment): `adjustment` is one signed number; a percent uses a
 * direction select, a fixed amount carries its own sign.
 */
export function AmountAdjustment({
  template,
  dispatch,
}: {
  template: AdjustableTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  const enabled = template.adjustment !== undefined;
  const adjustmentType: AdjustmentType = template.adjustmentType ?? 'percent';
  const adjustment = template.adjustment ?? 0;
  const increasing = adjustment >= 0;
  const magnitude = Math.abs(adjustment);
  const apply = (next: number | undefined, type: AdjustmentType | undefined) =>
    dispatch(
      updateTemplate({
        type: template.type,
        adjustment: next,
        adjustmentType: type,
      }),
    );
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <SelectField
        label={
          template.type === 'weeklyAverage'
            ? t('Adjustment per week')
            : t('Adjustment')
        }
        value={enabled ? adjustmentType : 'none'}
        options={[
          ['none', t('No adjustment')],
          ['fixed', t('Fixed amount')],
          ['percent', t('Percentage')],
        ]}
        onChange={unit =>
          unit === 'none'
            ? apply(undefined, undefined)
            : apply(template.adjustment ?? DEFAULT_MAGNITUDE, unit)
        }
      />
      {enabled &&
        (adjustmentType === 'fixed' ? (
          <AmountField
            label={t('Amount')}
            value={adjustment}
            onChange={v => apply(v, 'fixed')}
          />
        ) : (
          <>
            <SelectField
              label={t('Direction')}
              value={increasing ? 'increase' : 'decrease'}
              options={[
                ['increase', t('Increase')],
                ['decrease', t('Decrease')],
              ]}
              onChange={d =>
                apply(d === 'decrease' ? -magnitude : magnitude, 'percent')
              }
            />
            <IntField
              label={t('Percent')}
              min={0}
              value={magnitude}
              onChange={p => {
                const pct = Math.min(MAX_PERCENT, p);
                apply(increasing ? pct : -pct, 'percent');
              }}
            />
          </>
        ))}
    </div>
  );
}
