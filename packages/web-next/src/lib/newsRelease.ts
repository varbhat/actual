// Which release to announce with the "What's new" notification (pure; see
// desktop-client's news/utils.ts).
import type { NewsEntry } from './news';
import { cmpSemanticVersion } from './versions';

type ReleaseEntry = NewsEntry & { type: 'release'; version: string };

function isRelease(entry: NewsEntry): entry is ReleaseEntry {
  return entry.type === 'release' && entry.version !== undefined;
}

export function getNewestDate(entries: NewsEntry[]): string | undefined {
  return entries.reduce<string | undefined>(
    (newest, e) => (newest === undefined || e.date > newest ? e.date : newest),
    undefined,
  );
}

/**
 * The newest release published after `lastSeenDate` that the user is already
 * running. Newer releases are left to the "update available" notice; with no
 * baseline yet, nothing is unseen.
 */
export function getReleaseToNotify(
  entries: NewsEntry[],
  clientVersion: string,
  lastSeenDate: string | undefined,
): ReleaseEntry | undefined {
  if (!lastSeenDate) return undefined;
  return entries
    .filter(e => e.date > lastSeenDate)
    .filter(isRelease)
    .filter(e => cmpSemanticVersion(e.version, clientVersion) <= 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
}
