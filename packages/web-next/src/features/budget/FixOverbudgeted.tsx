import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { Button } from '#components/ui/Button';
import { Field } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import { useBudgetActions } from '#lib/budget';

import { MenuButton } from './PopoverMenuButton';
import { toBudgetActions } from './toBudgetMenu';
import type { ToBudgetSheetValues } from './toBudgetMenu';

export function FixOverbudgeted({
  month,
  amount,
  values,
}: {
  month: string;
  amount: number;
  values: ToBudgetSheetValues;
}) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const actions = useBudgetActions();
  const available = toBudgetActions(values);
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={300}
      target={
        <Button
          variant="danger-solid"
          size="sm"
          onClick={() => setOpened(o => !o)}
        >
          <Trans>Fix this</Trans>
        </Button>
      }
    >
      {(available.includes('disable-auto-hold') ||
        available.includes('reset-hold')) && (
        <div className="mb-3 space-y-1 border-b border-line pb-3">
          {available.includes('disable-auto-hold') && (
            <MenuButton
              onClick={() => {
                actions.resetIncomeCarryover.mutate({ month });
                setOpened(false);
              }}
            >
              <Trans>Disable current auto hold</Trans>
            </MenuButton>
          )}
          {available.includes('reset-hold') && (
            <MenuButton
              onClick={() => {
                actions.resetHold.mutate({ month });
                setOpened(false);
              }}
            >
              {t("Reset next month's buffer")}
            </MenuButton>
          )}
        </div>
      )}
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          if (!category) return;
          actions.coverOverbudgeted.mutate({
            month,
            category,
            amount: -amount,
          });
          setOpened(false);
        }}
      >
        <Field label={t('Cover overbudgeted from')}>
          <CategoryPicker
            month={month}
            value={category}
            onChange={setCategory}
            autoFocus={!available.includes('disable-auto-hold')}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button onClick={() => setOpened(false)}>
            <Trans>Cancel</Trans>
          </Button>
          <Button type="submit" variant="primary" disabled={!category}>
            {t('OK')}
          </Button>
        </div>
      </form>
    </Popover>
  );
}
