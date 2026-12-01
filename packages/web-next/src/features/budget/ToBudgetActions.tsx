import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { ChevronDown } from 'lucide-react';

import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { Button } from '#components/ui/Button';
import { Field, MoneyInput } from '#components/ui/Input';
import { Popover } from '#components/ui/Popover';
import { Segmented } from '#components/ui/Segmented';
import { useBudgetActions } from '#lib/budget';
import { parseMoney } from '#lib/format';

import { AutoAssignList } from './AutoAssignList';
import { integerText } from './integerText';
import { MenuButton } from './PopoverMenuButton';
import { toBudgetActions } from './toBudgetMenu';
import type { ToBudgetSheetValues } from './toBudgetMenu';

export function PositiveActions({
  month,
  values,
}: {
  month: string;
  values: ToBudgetSheetValues;
}) {
  const { t } = useTranslation();
  const amount = Math.max(values.toBudget, 0);
  const available = toBudgetActions(values);
  const [opened, setOpened] = useState(false);
  const [mode, setMode] = useState<'menu' | 'transfer' | 'hold'>('menu');
  const [tab, setTab] = useState<'auto' | 'manual'>(
    amount > 0 ? 'auto' : 'manual',
  );
  const [value, setValue] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const actions = useBudgetActions();
  const close = () => {
    setOpened(false);
    setMode('menu');
  };
  return (
    <Popover
      opened={opened}
      onChange={o => (o ? setOpened(true) : close())}
      position="bottom"
      width={320}
      target={
        <Button
          variant="success"
          size="sm"
          onClick={() => {
            setValue(integerText(amount));
            setOpened(o => !o);
          }}
        >
          <Trans>Budget</Trans> <ChevronDown className="size-4" />
        </Button>
      }
    >
      {mode === 'menu' && (
        <div className="space-y-2">
          {/* YNAB's Assign popover: Auto | Manually */}
          <Segmented
            fullWidth
            label={t('Budget')}
            value={tab}
            onChange={setTab}
            options={[
              { value: 'auto', label: t('Auto') },
              { value: 'manual', label: t('Manually') },
            ]}
          />
          {tab === 'auto' ? (
            <AutoAssignList month={month} onDone={close} />
          ) : (
            <div className="space-y-1">
              {available.includes('transfer') && (
                <MenuButton onClick={() => setMode('transfer')}>
                  <Trans>Move to a category</Trans>
                </MenuButton>
              )}
              {available.includes('hold') && (
                <MenuButton onClick={() => setMode('hold')}>
                  <Trans>Hold for next month</Trans>
                </MenuButton>
              )}
              {available.includes('disable-auto-hold') && (
                <MenuButton
                  onClick={() => {
                    actions.resetIncomeCarryover.mutate({ month });
                    close();
                  }}
                >
                  <Trans>Disable current auto hold</Trans>
                </MenuButton>
              )}
              {available.includes('reset-hold') && (
                <MenuButton
                  onClick={() => {
                    actions.resetHold.mutate({ month });
                    close();
                  }}
                >
                  {t("Reset next month's buffer")}
                </MenuButton>
              )}
              {available.length === 0 && (
                <p className="px-2 py-1 text-[13px] text-ink-muted">
                  <Trans>No actions available</Trans>
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {mode !== 'menu' && (
        <form
          className="space-y-3"
          onSubmit={e => {
            e.preventDefault();
            const cents = parseMoney(value) ?? 0;
            if (mode === 'transfer' && category) {
              actions.transferAvailable.mutate({
                month,
                amount: cents,
                category,
              });
            } else if (mode === 'hold') {
              actions.holdForNextMonth.mutate({ month, amount: cents });
            }
            close();
          }}
        >
          <Field
            label={mode === 'transfer' ? t('Move') : t('Hold for next month')}
          >
            <MoneyInput
              autoFocus
              value={value}
              onChange={e => setValue(e.target.value)}
            />
          </Field>
          {mode === 'transfer' && (
            <Field label={t('To')}>
              <CategoryPicker
                month={month}
                value={category}
                onChange={setCategory}
              />
            </Field>
          )}
          <div className="flex justify-end gap-2">
            <Button onClick={close}>
              <Trans>Cancel</Trans>
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={mode === 'transfer' && !category}
            >
              {t('OK')}
            </Button>
          </div>
        </form>
      )}
    </Popover>
  );
}
