import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

import { DATE_FORMATS } from './importParse';
import type { CsvMapping } from './importParse';

/** "Choose the CSV column to match each field" (YNAB/Actual CSV import). */
export function CsvMappingForm({
  columns,
  value,
  onChange,
}: {
  columns: string[];
  value: CsvMapping;
  onChange: (m: CsvMapping) => void;
}) {
  const { t } = useTranslation();
  const select = (key: keyof CsvMapping, label: string) => (
    <label className="block space-y-1" key={key}>
      <span className="block text-[12px] font-semibold">{label}</span>
      <select
        value={(value[key] as string | null) ?? ''}
        onChange={e => onChange({ ...value, [key]: e.target.value || null })}
        className={cn(inputClass, 'h-8 px-2 text-[13px]')}
      >
        <option value="">
          <Trans>Select…</Trans>
        </option>
        {columns.map(c => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-ink-muted">
        {t('Choose the CSV column that matches each field.')}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {select('date', t('Date'))}
        {select('payee', t('Payee'))}
        {select('notes', t('Notes'))}
        {select('category', t('Category'))}
        {value.splitMode && !value.inOutMode ? (
          <>
            {select('outflow', t('Outflow'))}
            {select('inflow', t('Inflow'))}
          </>
        ) : (
          <>
            {value.inOutMode && select('inOut', t('In/Out'))}
            {select('amount', t('Amount'))}
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
        <label className="flex items-center gap-2">
          <Trans>Date format</Trans>
          <select
            value={value.dateFormat}
            onChange={e =>
              onChange({
                ...value,
                dateFormat: e.target.value as CsvMapping['dateFormat'],
              })
            }
            className={cn(inputClass, 'h-8 w-36 px-2 text-[13px]')}
          >
            {DATE_FORMATS.map(f => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value.splitMode}
            onChange={e => onChange({ ...value, splitMode: e.target.checked })}
            className="size-4 accent-[var(--color-primary)]"
          />
          {t('Split amount into separate inflow/outflow columns')}
        </label>
        {/* Desktop's "Select column to specify if amount goes in/out". */}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!value.inOutMode}
            onChange={e => onChange({ ...value, inOutMode: e.target.checked })}
            className="size-4 accent-[var(--color-primary)]"
          />
          {t('Select column to specify if amount goes in/out')}
        </label>
        {value.inOutMode && (
          <input
            aria-label={t('In/Out outflow value')}
            placeholder={t('Value for out rows, e.g. DR')}
            value={value.outValue ?? ''}
            onChange={e => onChange({ ...value, outValue: e.target.value })}
            className={cn(inputClass, 'h-8 w-40 px-2 text-[13px]')}
          />
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value.flipAmount}
            onChange={e => onChange({ ...value, flipAmount: e.target.checked })}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Flip amount</Trans>
        </label>
      </div>
    </div>
  );
}
