import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ComboboxField } from './Combobox';
import { useCategoryOptions } from './useCategoryOptions';

export function CategoryPicker(props: {
  value: string | null;
  onChange: (id: string | null) => void;
  month?: string;
  includeIncome?: boolean;
  includeToBudget?: boolean;
  excludeIds?: string[];
  autoFocus?: boolean;
  placeholder?: string;
  className?: string;
  footer?: ReactNode;
}) {
  const { t } = useTranslation();
  const options = useCategoryOptions(props);
  return (
    <ComboboxField
      options={options}
      value={props.value}
      onChange={v => props.onChange(v)}
      autoFocus={props.autoFocus}
      placeholder={props.placeholder ?? t('Select a category')}
      className={props.className}
      footer={props.footer}
      aria-label={t('Category')}
      selectedSection={t('Selected')}
    />
  );
}
