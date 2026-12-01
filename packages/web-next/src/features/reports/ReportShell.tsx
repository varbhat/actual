import { useRef } from 'react';
import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Full-page report layout (YNAB Reflect): back link, H1, actions, a filter
// row with the range pill and transaction filters, then content cards.
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Save } from 'lucide-react';

import { Button } from '#components/ui/Button';

import { SnapshotButton } from './SnapshotButton';

export function ReportShell({
  title,
  filters,
  actions,
  onSaveWidget,
  dirty,
  children,
}: {
  title: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  onSaveWidget?: () => void;
  dirty?: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  return (
    <div className="flex h-full flex-col">
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto bg-band">
        <div className="mx-auto max-w-[1200px] space-y-4 px-6 py-5 max-md:pb-28">
          <Link
            to="/reports"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" />
            <Trans>Reports</Trans>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold">{title}</h1>
            <div className="ml-auto flex items-center gap-2">
              {actions}
              <SnapshotButton
                container={contentRef}
                name={typeof title === 'string' ? title : t('Report')}
              />
              {onSaveWidget && (
                <Button
                  size="sm"
                  variant="primary"
                  disabled={!dirty}
                  icon={<Save className="size-4" />}
                  onClick={onSaveWidget}
                >
                  <Trans>Save widget</Trans>
                </Button>
              )}
            </div>
          </div>
          {filters && (
            <div className="flex flex-wrap items-center gap-2">{filters}</div>
          )}
          <div ref={contentRef} className="space-y-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
