import { useTranslation } from 'react-i18next';

import { numberFormats } from '@actual-app/core/shared/util';

import { Switch } from '#components/ui/Switch';
import { useSyncedPref } from '#lib/prefs';

import { selectClass } from './fieldClass';
import { Section } from './Section';
import { SettingRow } from './SettingRow';

const DATE_FORMATS = [
  'MM/dd/yyyy',
  'dd/MM/yyyy',
  'yyyy-MM-dd',
  'MM.dd.yyyy',
  'dd.MM.yyyy',
  'dd-MM-yyyy',
];

export function FormattingSection() {
  const { t } = useTranslation();
  const [numberFormat = 'comma-dot', setNumberFormat] =
    useSyncedPref('numberFormat');
  const [hideFraction, setHideFraction] = useSyncedPref('hideFraction');
  const [dateFormat = 'MM/dd/yyyy', setDateFormat] =
    useSyncedPref('dateFormat');
  const [firstDay = '0', setFirstDay] = useSyncedPref('firstDayOfWeekIdx');
  const days = [
    t('Sunday'),
    t('Monday'),
    t('Tuesday'),
    t('Wednesday'),
    t('Thursday'),
    t('Friday'),
    t('Saturday'),
  ];
  const noFraction = String(hideFraction) === 'true';
  return (
    <Section
      id="formatting"
      title={t('Formatting')}
      description={t('How numbers and dates appear throughout this budget.')}
    >
      <SettingRow label={t('Number format')}>
        <select
          aria-label={t('Number format')}
          className={selectClass}
          value={numberFormat}
          onChange={e => setNumberFormat(e.target.value as never)}
        >
          {numberFormats.map(f => (
            <option key={f.value} value={f.value}>
              {noFraction ? f.labelNoFraction : f.label}
            </option>
          ))}
        </select>
      </SettingRow>
      <SettingRow label={t('Hide decimal places')}>
        <Switch
          aria-label={t('Hide decimal places')}
          checked={noFraction}
          onChange={on => setHideFraction(String(on) as never)}
        />
      </SettingRow>
      <SettingRow label={t('Date format')}>
        <select
          aria-label={t('Date format')}
          className={selectClass}
          value={dateFormat}
          onChange={e => setDateFormat(e.target.value)}
        >
          {DATE_FORMATS.map(f => (
            <option key={f} value={f}>
              {f.toUpperCase()}
            </option>
          ))}
        </select>
      </SettingRow>
      <SettingRow label={t('First day of the week')}>
        <select
          aria-label={t('First day of the week')}
          className={selectClass}
          value={firstDay}
          onChange={e => setFirstDay(e.target.value as never)}
        >
          {days.map((d, i) => (
            <option key={i} value={String(i)}>
              {d}
            </option>
          ))}
        </select>
      </SettingRow>
    </Section>
  );
}
