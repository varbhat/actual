import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useLocation, useNavigate } from '@tanstack/react-router';

import { dismissToast, toast } from '#components/ui/Toast';
import { APP_VERSION } from '#lib/appUpdate';
import { useNews } from '#lib/news';
import { getNewestDate, getReleaseToNotify } from '#lib/newsRelease';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';

const TOAST_ID = 'news-release-notification';

/**
 * "What's new in Actual x.y": a sticky notice the first time a release the
 * user is already running shows up in the news feed (off with the feed).
 */
export function useNewsNotification() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const pathname = useLocation({ select: l => l.pathname });
  const { enabled, entries } = useNews();
  const lastSeen = useGlobalPrefs().lastSeenNewsDate;
  const { mutate: save } = useSaveGlobalPrefs();

  // Reaching the page makes the notice redundant.
  useEffect(() => {
    if (pathname === '/notifications') dismissToast(TOAST_ID);
  }, [pathname]);

  useEffect(() => {
    if (!enabled || entries.length === 0) return;
    if (!lastSeen) {
      // First run: start from where the feed is now, not from old news.
      const newest = getNewestDate(entries);
      if (newest) save({ lastSeenNewsDate: newest });
      return;
    }
    const release = getReleaseToNotify(entries, APP_VERSION, lastSeen);
    if (!release) return;
    toast(
      t(
        'You are now running a new version of Actual. Take a look at what has changed.',
      ),
      {
        id: TOAST_ID,
        sticky: true,
        title: t("What's new in Actual {{version}}", {
          version: release.version,
        }),
        action: {
          label: t("See what's new"),
          run: () => void navigate({ to: '/notifications' }),
        },
        // Only this release counts as seen: newer ones not yet installed
        // still get their notice once they are.
        onClose: () => save({ lastSeenNewsDate: release.date }),
      },
    );
  }, [enabled, entries, lastSeen, save, navigate, t]);
}
