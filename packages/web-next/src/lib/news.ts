// Actual's in-app news feed (release notes and posts), gated by `showNewsFeed`.
import { useQuery } from '@tanstack/react-query';

import { useGlobalPrefs } from './prefs';

export type NewsEntry = {
  id: string;
  type: 'release' | 'post';
  title: string;
  date: string;
  version?: string;
  url: string;
  body: string;
  details?: string;
};

const FEED =
  import.meta.env.VITE_NEWS_FEED_URL ??
  'https://raw.githubusercontent.com/actualbudget/actual/master/packages/desktop-client/src/data/news.json';

export function useNews() {
  const prefs = useGlobalPrefs();
  const enabled = prefs.showNewsFeed ?? true;
  const query = useQuery({
    queryKey: ['news'],
    enabled,
    staleTime: 6 * 60 * 60 * 1000,
    queryFn: async () => {
      const res = await fetch(FEED);
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as {
        schemaVersion: number;
        entries: NewsEntry[];
      };
      if (json.schemaVersion !== 1) return [];
      return [...json.entries].sort((a, b) => b.date.localeCompare(a.date));
    },
  });
  const lastSeen = prefs.lastSeenNewsDate ?? '';
  const unread = (query.data ?? []).filter(e => e.date > lastSeen).length;
  return {
    enabled,
    entries: query.data ?? [],
    unread,
    isError: query.isError,
    isPending: query.isPending,
  };
}
