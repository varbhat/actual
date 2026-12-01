import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { send } from '#lib/backend';
import { useSyncedPref } from '#lib/prefs';

import { Section } from './Section';

export function BudgetTypeSection() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [type = 'envelope', setType] = useSyncedPref('budgetType');
  const [busy, setBusy] = useState(false);
  const switchType = async () => {
    setBusy(true);
    try {
      setType(type === 'envelope' ? 'tracking' : 'envelope');
      await send('reset-budget-cache');
      await queryClient.invalidateQueries();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section
      id="budget-type"
      title={t('Budget type')}
      description={
        <>
          <p>
            <strong>
              <Trans>Envelope budgeting</Trans>
            </strong>{' '}
            {t(
              '(recommended) gives every dollar a job: you budget only money you already have, and leftover money rolls over.',
            )}
          </p>
          <p className="mt-1">
            <strong>
              <Trans>Tracking budgeting</Trans>
            </strong>{' '}
            {t(
              'compares what you plan to earn and spend each month with what actually happens.',
            )}
          </p>
          <p className="mt-1">
            {t('This budget currently uses {{type}} budgeting.', {
              type: type === 'tracking' ? t('tracking') : t('envelope'),
            })}
          </p>
        </>
      }
      action={
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => void switchType()}
        >
          {type === 'tracking'
            ? t('Switch to envelope budgeting')
            : t('Switch to tracking budgeting')}
        </Button>
      }
    />
  );
}
