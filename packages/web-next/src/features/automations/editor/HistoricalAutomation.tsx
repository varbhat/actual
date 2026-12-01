import { useTranslation } from 'react-i18next';

import { WEEKDAYS } from '@actual-app/core/shared/months';
import type {
  AverageTemplate,
  CopyTemplate,
  WeeklyAverageTemplate,
} from '@actual-app/core/types/models/templates';

import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { IntField } from '#features/automations/IntField';
import { SelectField } from '#features/automations/SelectField';
import {
  useDaysOfWeek,
  WEEKDAY_OPTION_ORDER,
} from '#features/automations/useDaysOfWeek';

import { AmountAdjustment } from './AmountAdjustment';

type HistoricalTemplate =
  | CopyTemplate
  | AverageTemplate
  | WeeklyAverageTemplate;

function periodCount(template: HistoricalTemplate): number {
  switch (template.type) {
    case 'average':
      return template.numMonths;
    case 'weeklyAverage':
      return template.numWeeks;
    case 'copy':
      return template.lookBack;
    default:
      throw new Error(
        `Unknown historical template: ${String(template satisfies never)}`,
      );
  }
}

export function HistoricalAutomation({
  template,
  dispatch,
}: {
  template: HistoricalTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  const days = useDaysOfWeek();
  const setPeriods = (n: number) => {
    switch (template.type) {
      case 'average':
        return dispatch(updateTemplate({ type: 'average', numMonths: n }));
      case 'weeklyAverage':
        return dispatch(updateTemplate({ type: 'weeklyAverage', numWeeks: n }));
      case 'copy':
        return dispatch(updateTemplate({ type: 'copy', lookBack: n }));
      default:
        return undefined;
    }
  };
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          label={t('Mode')}
          value={template.type}
          options={[
            ['copy', t('Copy a previous month')],
            ['average', t('Average of previous months')],
            ['weeklyAverage', t('Average of previous weeks')],
          ]}
          onChange={type => dispatch(updateTemplate({ type }))}
        />
        <IntField
          label={
            template.type === 'weeklyAverage'
              ? t('Number of weeks back')
              : t('Number of months back')
          }
          value={periodCount(template)}
          onChange={setPeriods}
        />
        {template.type === 'weeklyAverage' && (
          <SelectField
            label={t('Once every')}
            value={template.weekday}
            options={WEEKDAY_OPTION_ORDER.map(
              d => [WEEKDAYS[d], days[d]] as const,
            )}
            onChange={weekday =>
              dispatch(updateTemplate({ type: 'weeklyAverage', weekday }))
            }
          />
        )}
      </div>
      {(template.type === 'average' || template.type === 'weeklyAverage') && (
        <AmountAdjustment template={template} dispatch={dispatch} />
      )}
    </div>
  );
}
