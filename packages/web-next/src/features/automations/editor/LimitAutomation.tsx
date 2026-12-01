import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import {
  dayFromDate,
  firstDayOfMonth,
  parseDate,
} from '@actual-app/core/shared/months';
import type { LimitTemplate } from '@actual-app/core/types/models/templates';
import { getDay, setDay } from 'date-fns';

import { updateTemplate } from '#features/automations/actions';
import type { Action } from '#features/automations/actions';
import { AmountField } from '#features/automations/AmountField';
import { SelectField } from '#features/automations/SelectField';
import { useDaysOfWeek } from '#features/automations/useDaysOfWeek';
import { formatMoney } from '#lib/format';

/** Balance cap ("limit"): daily/weekly/monthly cap, optional hold of overflow. */
export function LimitAutomation({
  template,
  dispatch,
  defaultWeeklyStart,
}: {
  template: LimitTemplate;
  dispatch: (a: Action) => void;
  defaultWeeklyStart?: string;
}) {
  const { t } = useTranslation();
  const days = useDaysOfWeek();
  // Read the clock once per mount (render must stay pure).
  const [monthStart] = useState(() => dayFromDate(firstDayOfMonth(new Date())));
  const start = template.start ?? defaultWeeklyStart ?? monthStart;
  const dayOfWeek = getDay(parseDate(start));
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <AmountField
          label={t('Amount')}
          value={template.amount}
          onChange={amount =>
            dispatch(updateTemplate({ type: 'limit', amount }))
          }
        />
        <SelectField
          label={t('Every')}
          value={template.period}
          options={[
            ['daily', t('Day')],
            ['weekly', t('Week')],
            ['monthly', t('Month')],
          ]}
          onChange={period =>
            dispatch(
              period === 'weekly' && !template.start
                ? updateTemplate({ type: 'limit', period, start })
                : updateTemplate({ type: 'limit', period }),
            )
          }
        />
      </div>
      <p className="text-[12px] text-ink-muted">
        <Trans>
          A weekly or daily cap is multiplied by the number of weeks or days in
          the month, so the effective monthly cap changes with each month. For
          example, a {{ weekly: formatMoney(5000) }}/week cap caps the balance
          at {{ fourWeeks: formatMoney(20000) }} in months with 4 weeks and{' '}
          {{ fiveWeeks: formatMoney(25000) }} in months with 5.
        </Trans>
      </p>
      <div className="grid items-end gap-3 sm:grid-cols-2">
        {template.period === 'weekly' && (
          <SelectField
            label={t('Weekday')}
            value={String(dayOfWeek)}
            options={Object.entries(days).map(([k, v]) => [k, v] as const)}
            onChange={v =>
              dispatch(
                updateTemplate({
                  type: 'limit',
                  start: dayFromDate(setDay(parseDate(start), Number(v))),
                }),
              )
            }
          />
        )}
        <label className="flex items-center gap-2 pb-2 text-[13px]">
          <input
            type="checkbox"
            className="size-4 accent-[var(--color-primary)]"
            checked={!!template.hold}
            onChange={e =>
              dispatch(
                updateTemplate({ type: 'limit', hold: e.target.checked }),
              )
            }
          />
          <Trans>Retain existing funds over the cap</Trans>
        </label>
      </div>
    </div>
  );
}
