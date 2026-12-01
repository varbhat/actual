import { useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';

import { ComboboxField } from './Combobox';
import { usePayeeOptions } from './usePayeeOptions';

export function PayeePicker({
  value,
  onChange,
  account,
  autoFocus,
  className,
}: {
  value: string | null;
  onChange: (id: string | null) => void;
  account?: string | null;
  autoFocus?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const options = usePayeeOptions({ excludeAccount: account });
  const queryClient = useQueryClient();
  return (
    <ComboboxField
      options={options}
      value={value}
      onChange={v => onChange(v)}
      placeholder={t('Payee')}
      aria-label={t('Payee')}
      autoFocus={autoFocus}
      className={className}
      onCreate={async name => {
        const id = (await send('payee-create', { name })) as string;
        await queryClient.invalidateQueries({ queryKey: ['payees'] });
        onChange(id);
      }}
      createLabel={name => t('Create "{{name}}" payee', { name })}
    />
  );
}
