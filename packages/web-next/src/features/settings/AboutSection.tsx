import { Trans, useTranslation } from 'react-i18next';

import { Link } from '@tanstack/react-router';

import { ExternalLink } from '#components/ui/ExternalLink';
import { Switch } from '#components/ui/Switch';
import { APP_VERSION, isOutdated, useLatestVersion } from '#lib/appUpdate';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';

import { Section } from './Section';
import { useServerVersion } from './useMetadataPrefs';

export function AboutSection() {
  const { t } = useTranslation();
  const serverVersion = useServerVersion();
  const prefs = useGlobalPrefs();
  const save = useSaveGlobalPrefs();
  const { data: latest } = useLatestVersion(
    (prefs.notifyWhenUpdateIsAvailable ?? true) && !import.meta.env.DEV,
  );
  return (
    <Section id="about" title={t('About')}>
      <dl className="grid grid-cols-[160px_1fr] gap-y-1 text-[14px]">
        <dt className="text-ink-muted">
          <Trans>Client version</Trans>
        </dt>
        <dd>
          v{APP_VERSION}
          {latest && isOutdated(APP_VERSION, latest) ? (
            <span className="ml-2 font-semibold text-primary">
              {t('New version available: {{version}}', { version: latest })}
            </span>
          ) : latest && latest !== 'unknown' ? (
            <span className="ml-2 text-ink-muted">{t('(latest)')}</span>
          ) : null}
        </dd>
        <dt className="text-ink-muted">
          <Trans>Server version</Trans>
        </dt>
        <dd>{serverVersion ? `v${serverVersion}` : t('No server')}</dd>
      </dl>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
        <ExternalLink
          className="font-semibold"
          href="https://actualbudget.org/docs/releases"
        >
          <Trans>Release notes</Trans>
        </ExternalLink>
        <Link
          to="/notifications"
          className="font-semibold text-primary hover:underline"
        >
          <Trans>Notifications</Trans>
        </Link>
      </div>
      <div className="mt-4 flex flex-col items-start gap-2 text-[14px]">
        <Switch
          checked={prefs.notifyWhenUpdateIsAvailable ?? true}
          onChange={on => save.mutate({ notifyWhenUpdateIsAvailable: on })}
          label={t('Notify me when an update is available')}
        />
        <Switch
          checked={prefs.showNewsFeed ?? true}
          onChange={on => save.mutate({ showNewsFeed: on })}
          label={t('Show in-app notifications')}
        />
      </div>
    </Section>
  );
}
