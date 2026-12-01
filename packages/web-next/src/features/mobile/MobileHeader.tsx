import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useRouter } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

export function MobileHeader({
  title,
  back,
  actions,
  children,
}: {
  title: ReactNode;
  back?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <header className="shrink-0 bg-shell px-2 pt-[max(8px,env(safe-area-inset-top))] pb-2 text-shell-text">
      <div className="flex min-h-10 items-center gap-1">
        {back && (
          <button
            type="button"
            aria-label={t('Back')}
            onClick={() => router.history.back()}
            className="rounded-full p-2 hover:bg-shell-hover"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}
        <div className="min-w-0 flex-1 truncate px-2 text-lg font-bold">
          {title}
        </div>
        {actions}
      </div>
      {children}
    </header>
  );
}
