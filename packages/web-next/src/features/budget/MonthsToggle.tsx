import { useTranslation } from 'react-i18next';

import { Segmented } from '#components/ui/Segmented';
import { useSaveGlobalPrefs } from '#lib/prefs';

/**
 * Number of months shown side by side (Actual's `maxMonths` global pref), on
 * the shared Segmented control (Mantine SegmentedControl). Offers as many months as fit on screen
 * (up to 6), like desktop's DynamicBudgetTable.
 */
export function MonthsToggle({
  value,
  possible,
}: {
  value: number;
  possible: number;
}) {
  const { t } = useTranslation();
  const save = useSaveGlobalPrefs();
  const options = Array.from(
    { length: Math.max(possible, value, 1) },
    (_, i) => i + 1,
  );
  if (options.length < 2) return null;
  return (
    <Segmented
      size="sm"
      label={t('Months shown')}
      value={String(value)}
      onChange={v => save.mutate({ maxMonths: Number(v) })}
      options={options.map(n => ({
        value: String(n),
        label: n,
        title: t('Show {{n}} months', { n }),
      }))}
    />
  );
}
