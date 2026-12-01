import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';

// Actual's "Download snapshot": saves the report's chart as a PNG.
import { downloadChartImage } from '@tanstack/charts/export';
import { Camera } from 'lucide-react';

import { IconButton } from '#components/ui/IconButton';
import { toast } from '#components/ui/Toast';

export function SnapshotButton({
  container,
  name,
}: {
  container: RefObject<HTMLElement | null>;
  name: string;
}) {
  const { t } = useTranslation();
  return (
    <IconButton
      label={t('Download snapshot')}
      onClick={async () => {
        const target =
          container.current?.querySelector('svg.ts-chart')?.parentElement;
        if (!target) {
          return toast(t('This report has no chart to save.'), {
            tone: 'error',
          });
        }
        const date = new Date().toISOString().slice(0, 10);
        await downloadChartImage(target, `${date} ${name}.png`, {
          scale: 2,
          background:
            getComputedStyle(document.body).backgroundColor || '#ffffff',
        });
      }}
    >
      <Camera className="size-4" />
    </IconButton>
  );
}
