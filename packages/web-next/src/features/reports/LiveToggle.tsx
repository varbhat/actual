import { useTranslation } from 'react-i18next';

import type { TimeFrame } from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';

import type { MonthRange } from './range';

/**
 * Desktop's Live/Static button: a live time frame follows today, a static one
 * stays on the months it shows now.
 */
export function LiveToggle({
  value,
  range,
  onChange,
}: {
  value: TimeFrame | undefined;
  range: MonthRange | null;
  onChange: (tf: TimeFrame) => void;
}) {
  const { t } = useTranslation();
  const isStatic = value?.mode === 'static';
  return (
    <Button
      variant={isStatic ? 'secondary' : 'primary'}
      aria-pressed={!isStatic}
      title={
        isStatic
          ? t('Static: the range stays on these dates')
          : t('Live: the range moves with today')
      }
      disabled={!range}
      onClick={() =>
        range &&
        onChange({
          start: range.start,
          end: range.end,
          mode: isStatic ? 'sliding-window' : 'static',
        })
      }
    >
      {isStatic ? t('Static') : t('Live')}
    </Button>
  );
}
