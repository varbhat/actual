import { Trans, useTranslation } from 'react-i18next';

// Saved locations of a payee (used for "Near you" suggestions on mobile),
// each with desktop's "Forget location" action.
import * as monthUtils from '@actual-app/core/shared/months';
import { MapPin } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { toast } from '#components/ui/Toast';
import { InspectorCard } from '#features/budget/InspectorCard';
import { useForgetPayeeLocation, usePayeeLocations } from '#lib/payeeLocations';
import { useFormatDate } from '#lib/useFormatDate';

export function PayeeLocationsCard({ payeeId }: { payeeId: string }) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { data: locations = [] } = usePayeeLocations(payeeId);
  const forget = useForgetPayeeLocation();
  if (locations.length === 0) return null;
  return (
    <InspectorCard title={t('Locations')}>
      <ul className="space-y-1">
        {locations.map(l => (
          <li key={l.id} className="flex items-center gap-2 text-[13px]">
            <MapPin className="size-4 shrink-0 text-ink-muted" />
            <span className="min-w-0 flex-1">
              <span className="block truncate tabular-nums">
                {l.latitude.toFixed(5)}, {l.longitude.toFixed(5)}
              </span>
              <span className="block text-[12px] text-ink-muted">
                {t('Saved {{date}}', {
                  date: formatDate(
                    monthUtils.dayFromDate(new Date(l.created_at)),
                  ),
                })}
              </span>
            </span>
            <Button
              size="xs"
              variant="ghost"
              onClick={() =>
                forget.mutate(l.id, {
                  onSuccess: () =>
                    toast(t('Location forgotten'), { tone: 'success' }),
                })
              }
            >
              <Trans>Forget location</Trans>
            </Button>
          </li>
        ))}
      </ul>
    </InspectorCard>
  );
}
