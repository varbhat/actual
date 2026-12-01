import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import Markdown from 'react-markdown';

import remarkGfm from 'remark-gfm';

import { PageHeader } from '#components/shell/PageHeader';
import { ExternalLink } from '#components/ui/ExternalLink';
import { admonitionsToQuotes } from '#lib/admonitions';
import { useNews } from '#lib/news';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';
import { useFormatDate } from '#lib/useFormatDate';

const md =
  '[&_blockquote]:my-2 [&_blockquote]:rounded-lg [&_blockquote]:bg-underfunded-bg/50 [&_blockquote]:px-3 [&_blockquote]:py-1 [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-1.5 [&_ul]:list-disc [&_h3]:mt-3 [&_h3]:font-bold';

export function NotificationsPage() {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { enabled, entries, isError, isPending } = useNews();
  const prefs = useGlobalPrefs();
  const save = useSaveGlobalPrefs();
  const [seen] = useState(prefs.lastSeenNewsDate ?? '');
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const newest = entries[0]?.date;
    if (newest && newest !== prefs.lastSeenNewsDate) {
      save.mutate({ lastSeenNewsDate: newest });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries[0]?.date]);
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('Notifications')}
        subtitle={t('News and release notes from the Actual team.')}
      />
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto bg-band px-6 py-5">
        <div className="mx-auto max-w-3xl space-y-3">
          {!enabled && (
            <p className="text-ink-muted">
              {t('In-app notifications are turned off in Settings.')}
            </p>
          )}
          {enabled && isPending && (
            <p className="text-ink-muted">
              <Trans>Loading…</Trans>
            </p>
          )}
          {enabled && isError && (
            <p className="text-ink-muted">
              <Trans>Could not load the news feed.</Trans>
            </p>
          )}
          {entries.map(e => (
            <article
              key={e.id}
              className="rounded-2xl bg-canvas p-5 shadow-[0_0_0_1px_var(--color-line)]"
            >
              <div className="flex items-center gap-2 text-[12px] text-ink-muted">
                <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">
                  {e.type === 'release'
                    ? t('Release {{v}}', { v: e.version })
                    : t('Post')}
                </span>
                {formatDate(e.date)}
                {e.date > seen && (
                  <span className="rounded-full bg-funded-bg px-2 py-0.5 font-semibold text-funded-ink">
                    <Trans>New</Trans>
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-lg font-bold">
                <ExternalLink href={e.url} className="text-ink">
                  {e.title}
                </ExternalLink>
              </h2>
              <div className={`text-[14px] ${md}`}>
                <Markdown remarkPlugins={[remarkGfm]}>
                  {admonitionsToQuotes(e.body)}
                </Markdown>
              </div>
              {e.details && (
                <>
                  <button
                    type="button"
                    onClick={() => setOpen(open === e.id ? null : e.id)}
                    className="mt-2 text-[13px] font-semibold text-primary"
                  >
                    {open === e.id
                      ? t('Hide all changes')
                      : t('Show all changes')}
                  </button>
                  {open === e.id && (
                    <div className={`mt-2 text-[13px] ${md}`}>
                      <Markdown remarkPlugins={[remarkGfm]}>
                        {admonitionsToQuotes(e.details)}
                      </Markdown>
                    </div>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
