import { Trans, useTranslation } from 'react-i18next';

import type { RemainderTemplate } from '@actual-app/core/types/models/templates';

import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { IntField } from '#features/automations/IntField';

export function RemainderAutomation({
  template,
  dispatch,
}: {
  template: RemainderTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid items-end gap-3 sm:grid-cols-[1fr_2fr]">
      <IntField
        label={t('Weight')}
        value={template.weight ?? 1}
        onChange={weight =>
          dispatch(updateTemplate({ type: 'remainder', weight }))
        }
      />
      <p className="pb-2 text-[12px] text-ink-muted">
        <Trans>
          Categories with higher weights get a bigger share of the leftover To
          Budget.
        </Trans>
      </p>
    </div>
  );
}
