import { Trans, useTranslation } from 'react-i18next';

import { currencies, getCurrency } from '@actual-app/core/shared/currencies';
import { useQueryClient } from '@tanstack/react-query';

import { Switch } from '#components/ui/Switch';
import { send } from '#lib/backend';
import { prefKeys, useSyncedPref } from '#lib/prefs';

import { selectClass } from './fieldClass';
import { Section } from './Section';
import { SettingRow } from './SettingRow';

/** The budget's currency (Actual's Currency settings; YNAB's Plan settings). */
export function CurrencySection() {
  const { t } = useTranslation();
  const [code = ''] = useSyncedPref('defaultCurrencyCode');
  const queryClient = useQueryClient();
  const [position = 'before', setPosition] = useSyncedPref(
    'currencySymbolPosition',
  );
  const [space, setSpace] = useSyncedPref(
    'currencySpaceBetweenAmountAndSymbol',
  );
  // Same as desktop-client's settings/Currency.tsx: a currency brings its
  // number format, decimals, symbol position and spacing; then the prefs are
  // reloaded once so every amount re-renders with the new formatting.
  const changeCurrency = async (next: string) => {
    const c = getCurrency(next);
    const save = (id: string, value: string) =>
      send('preferences/save', { id: id as never, value });
    await save('defaultCurrencyCode', next);
    // loot-core's formula functions format currency only when this flag is set.
    await save('flags.currency', String(!!next));
    if (next) {
      await save('numberFormat', c.numberFormat);
      await save('hideFraction', String(c.decimalPlaces === 0));
      await save(
        'currencySpaceBetweenAmountAndSymbol',
        String(!c.symbolFirst || c.symbol === c.code),
      );
      await save('currencySymbolPosition', c.symbolFirst ? 'before' : 'after');
    }
    await queryClient.invalidateQueries({ queryKey: prefKeys.synced });
  };
  return (
    <Section
      id="currency"
      title={t('Currency')}
      description={t('The currency used for amounts in this budget.')}
    >
      <SettingRow label={t('Default currency')}>
        <select
          aria-label={t('Default currency')}
          className={selectClass}
          value={code}
          onChange={e => void changeCurrency(e.target.value)}
        >
          {currencies.map(c => (
            <option key={c.code} value={c.code}>
              {c.code ? `${c.code} – ${c.name} (${c.symbol})` : t('None')}
            </option>
          ))}
        </select>
      </SettingRow>
      <SettingRow label={t('Symbol position')}>
        <select
          aria-label={t('Symbol position')}
          className={selectClass}
          value={position}
          onChange={e => setPosition(e.target.value as never)}
        >
          <option value="before">
            <Trans>Before amount</Trans>
          </option>
          <option value="after">
            <Trans>After amount</Trans>
          </option>
        </select>
      </SettingRow>
      <SettingRow label={t('Add space between amount and symbol')}>
        <Switch
          aria-label={t('Add space between amount and symbol')}
          checked={String(space) === 'true'}
          onChange={on => setSpace(String(on) as never)}
        />
      </SettingRow>
    </Section>
  );
}
