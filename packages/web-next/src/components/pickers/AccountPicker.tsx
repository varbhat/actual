import { useTranslation } from 'react-i18next';

import { useAccounts } from '#lib/data';

import { ComboboxField } from './Combobox';

export function AccountPicker({
  value,
  onChange,
  autoFocus,
  className,
  excludeId,
}: {
  value: string | null;
  onChange: (id: string | null) => void;
  autoFocus?: boolean;
  className?: string;
  excludeId?: string;
}) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const options = accounts
    .filter(a => !a.closed && a.id !== excludeId)
    .map(a => ({
      value: a.id,
      label: a.name,
      group: a.offbudget ? t('Off budget') : t('On budget'),
    }));
  return (
    <ComboboxField
      options={options}
      value={value}
      onChange={v => onChange(v)}
      placeholder={t('Account')}
      aria-label={t('Account')}
      autoFocus={autoFocus}
      className={className}
    />
  );
}
