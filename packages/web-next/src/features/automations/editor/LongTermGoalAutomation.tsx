import { useTranslation } from 'react-i18next';

import type { GoalTemplate } from '@actual-app/core/types/models/templates';

import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { AmountField } from '#features/automations/AmountField';

export function LongTermGoalAutomation({
  template,
  dispatch,
}: {
  template: GoalTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <AmountField
        label={t('Target amount')}
        value={template.amount}
        onChange={amount => dispatch(updateTemplate({ type: 'goal', amount }))}
      />
    </div>
  );
}
