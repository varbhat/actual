import { Trans, useTranslation } from 'react-i18next';

import type { ScheduleEntity } from '@actual-app/core/types/models';
import type { ScheduleTemplate } from '@actual-app/core/types/models/templates';
import { Link } from '@tanstack/react-router';

import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { SelectField } from '#features/automations/SelectField';

import { AmountAdjustment } from './AmountAdjustment';

export function ScheduleAutomation({
  schedules,
  template,
  dispatch,
}: {
  schedules: readonly ScheduleEntity[];
  template: ScheduleTemplate;
  dispatch: (a: Action) => void;
}) {
  const { t } = useTranslation();
  // Completed/deleted schedules can't be picked (as in Actual).
  const selectable = schedules
    .filter(
      (s): s is ScheduleEntity & { name: string } =>
        !!s.name && !s.completed && !s.tombstone,
    )
    .sort((a, b) =>
      a.name
        .trim()
        .localeCompare(b.name.trim(), undefined, { ignorePunctuation: true }),
    );
  if (!selectable.length) {
    return (
      <p className="text-[13px]">
        <Trans>
          No schedules found, create one in the{' '}
          <Link
            to="/schedules"
            className="font-semibold text-primary hover:underline"
          >
            schedules
          </Link>{' '}
          page.
        </Trans>
      </p>
    );
  }
  const current =
    template.scheduleId ??
    selectable.find(s => s.name === template.name)?.id ??
    '';
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={t('Schedule')}
          value={current}
          options={[
            ...(current ? [] : [['', t('Select a schedule')] as const]),
            ...selectable.map(s => [s.id, s.name] as const),
          ]}
          onChange={scheduleId => {
            const picked = selectable.find(s => s.id === scheduleId);
            dispatch(
              updateTemplate({
                type: 'schedule',
                scheduleId,
                name: picked?.name ?? '',
              }),
            );
          }}
        />
        <SelectField
          label={t('Savings mode')}
          value={String(!!template.full) as 'true' | 'false'}
          options={[
            ['false', t('Save up for the next occurrence')],
            ['true', t('Cover each occurrence when it occurs')],
          ]}
          onChange={full =>
            dispatch(
              updateTemplate({ type: 'schedule', full: full === 'true' }),
            )
          }
        />
      </div>
      <AmountAdjustment template={template} dispatch={dispatch} />
    </div>
  );
}
