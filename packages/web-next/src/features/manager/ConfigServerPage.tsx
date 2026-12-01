import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/TextInput';
import { send } from '#lib/backend';
import { useServerUrl } from '#lib/server';

import { ManagerShell } from './ManagerShell';

export function ConfigServerPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: current } = useServerUrl();
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const done = async () => {
    await queryClient.invalidateQueries({ queryKey: ['server'] });
    void navigate({ to: '/' });
  };
  const connect = async (value: string) => {
    setBusy(true);
    setError(null);
    const full = /^https?:\/\//.test(value) ? value : `https://${value}`;
    const res = (await send('set-server-url', { url: full })) as {
      error?: string;
    };
    setBusy(false);
    if (res.error) {
      setError(
        res.error === 'network-failure'
          ? t(
              'Server is not running at this URL. Make sure you have HTTPS set up properly.',
            )
          : t('Unable to connect to this server.'),
      );
    } else {
      await done();
    }
  };
  return (
    <ManagerShell title={t("Where's the server?")}>
      <p className="mb-5 text-[15px] text-ink-muted">
        {current
          ? t(
              'Currently using {{url}}. Enter a different URL to switch servers.',
              { url: current },
            )
          : t(
              'There is no server configured. After running the server, specify the URL here to use the app. You can always change this later.',
            )}
      </p>
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault();
          if (url) void connect(url);
        }}
      >
        <TextInput
          autoFocus
          aria-label={t('Server URL')}
          placeholder="https://example.com"
          value={url}
          onChange={e => setUrl(e.target.value)}
        />
        {error && <p className="text-[13px] text-danger">{error}</p>}
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={!url || busy}
        >
          <Trans>Connect</Trans>
        </Button>
      </form>
      <div className="mt-6 space-y-2">
        <Button
          className="w-full"
          variant="secondary"
          onClick={() => void connect(window.location.origin)}
        >
          <Trans>Use current domain</Trans>
        </Button>
        <Button
          className="w-full"
          variant="ghost"
          onClick={async () => {
            await send('set-server-url', { url: null as never });
            await done();
          }}
        >
          {current ? t('Stop using a server') : t("Don't use a server")}
        </Button>
        {current && (
          <Button
            className="w-full"
            variant="ghost"
            onClick={() => window.location.reload()}
          >
            <Trans>Reload from server</Trans>
          </Button>
        )}
      </div>
    </ManagerShell>
  );
}
