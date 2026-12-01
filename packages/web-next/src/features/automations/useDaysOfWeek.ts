import { useTranslation } from 'react-i18next';

/** 0 = Sunday … 6 = Saturday (same as Date.getDay and loot-core's WEEKDAYS). */
export function useDaysOfWeek(): Record<number, string> {
  const { t } = useTranslation();
  return {
    0: t('Sunday'),
    1: t('Monday'),
    2: t('Tuesday'),
    3: t('Wednesday'),
    4: t('Thursday'),
    5: t('Friday'),
    6: t('Saturday'),
  };
}

/** Pickers list Monday first. */
export const WEEKDAY_OPTION_ORDER = [1, 2, 3, 4, 5, 6, 0];
