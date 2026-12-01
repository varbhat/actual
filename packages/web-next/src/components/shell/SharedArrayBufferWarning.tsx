import { Trans, useTranslation } from 'react-i18next';

// Desktop's titlebar SharedArrayBufferWarning: without SharedArrayBuffer the
// backend runs in a fallback mode that can lose data.
import * as Platform from '@actual-app/core/shared/platform';
import { TriangleAlert } from 'lucide-react';

import { ExternalLink } from '#components/ui/ExternalLink';
import { Tooltip } from '#components/ui/Tooltip';

export function SharedArrayBufferWarning() {
  const { t } = useTranslation();
  if (typeof SharedArrayBuffer !== 'undefined' || Platform.isNativeMobileApp) {
    return null;
  }
  return (
    <Tooltip
      label={t(
        'Your environment does not support SharedArrayBuffer. You may experience data loss or degraded functionality. Click to learn more.',
      )}
    >
      <ExternalLink
        href="https://actualbudget.org/docs/troubleshooting/shared-array-buffer"
        className="flex w-fit items-center gap-1.5 rounded-lg bg-underfunded-bg px-2 py-1 text-[12px] font-semibold text-underfunded-ink hover:no-underline"
      >
        <TriangleAlert className="size-3.5" />
        <Trans>Warning</Trans>
      </ExternalLink>
    </Tooltip>
  );
}
