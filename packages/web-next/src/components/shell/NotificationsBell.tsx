import { useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';
import { Bell } from 'lucide-react';

import { Tooltip } from '#components/ui/Tooltip';
import { useNews } from '#lib/news';

export function NotificationsBell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { enabled, unread } = useNews();
  if (!enabled) return null;
  const label = unread
    ? t('Notifications ({{n}} new)', { n: unread })
    : t('Notifications');
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        onClick={() => void navigate({ to: '/notifications' })}
        className="relative rounded-lg p-1.5 text-shell-muted hover:bg-shell-hover hover:text-shell-text"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 grid min-w-4 place-items-center rounded-full bg-overspent-bg px-1 text-[10px] font-bold text-overspent-ink">
            {unread}
          </span>
        )}
      </button>
    </Tooltip>
  );
}
