import * as monthUtils from '@actual-app/core/shared/months';

import { useSyncedPrefs } from './prefs';

/** Formats ISO dates (yyyy-MM-dd) using the budget's date format preference. */
export function useFormatDate() {
  const { dateFormat = 'MM/dd/yyyy' } = useSyncedPrefs();
  return (date: string) => {
    try {
      return monthUtils.format(date, dateFormat);
    } catch {
      return date;
    }
  };
}
