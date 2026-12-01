import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// GoCardless / Enable Banking: pick a country and bank, authorize in a new
// window, wait for the server to report the accounts, then link them.
import { useQuery } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { selectClass } from '#features/settings/fieldClass';
import { send, sendChecked } from '#lib/backend';

import type { ExternalAccount, Provider } from './providers';

const COUNTRIES = [
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IS',
  'IE',
  'IT',
  'LV',
  'LI',
  'LT',
  'LU',
  'MT',
  'NL',
  'NO',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'GB',
];

type Bank = { id: string; name: string; maxConsentValidity?: number };
// oxlint-disable-next-line typescript/no-explicit-any -- provider payloads are untyped server JSON
type Any = Record<string, any>;

export function ExternalAuthDialog({
  provider,
  onClose,
  onAccounts,
}: {
  provider: Provider | null;
  onClose: () => void;
  onAccounts: (accounts: ExternalAccount[], requisitionId?: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const guess = (navigator.language.split('-')[1] ?? '').toUpperCase();
  const [country, setCountry] = useState(
    COUNTRIES.includes(guess) ? guess : '',
  );
  const [bank, setBank] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eb = provider?.id === 'enableBanking';
  const { data: banks = [], isFetching } = useQuery({
    queryKey: ['server', 'banks', provider?.id, country],
    enabled: !!provider && !!country,
    queryFn: async (): Promise<Bank[]> => {
      if (eb) {
        const r = (await send('enablebanking-aspsps', country)) as Any;
        if (r?.error) throw new Error(String(r.error));
        return (r?.aspsps ?? r?.data?.aspsps ?? []).map((a: Any) => ({
          id: `${a.country}:${a.name}`,
          name: a.beta ? `${a.name} (beta)` : a.name,
          maxConsentValidity: a.maximum_consent_validity,
        }));
      }
      const r = (await sendChecked('gocardless-get-banks', country)) as Any;
      return Array.isArray(r) ? r : [];
    },
  });
  useEffect(() => setBank(''), [country]);
  if (!provider) return null;
  const names = new Intl.DisplayNames([i18n.language || 'en'], {
    type: 'region',
  });
  const authorize = async () => {
    setWaiting(true);
    setError(null);
    try {
      if (eb) {
        const b = banks.find(x => x.id === bank);
        const r = (await sendChecked('enablebanking-start-auth', {
          aspspId: bank.split(':').slice(1).join(':'),
          country,
          redirectUrl: `${window.location.origin}/enablebanking/auth_callback`,
          maxConsentValidity: b?.maxConsentValidity,
        })) as Any;
        const url = r?.data?.url ?? r?.url;
        const state = r?.data?.state ?? r?.state;
        if (!url || !state) {
          throw new Error(r?.error ?? t('Missing auth URL or state'));
        }
        localStorage.setItem('enablebanking_auth_state', state);
        window.open(
          url,
          'enablebanking-auth',
          'width=600,height=700,popup=yes',
        );
        const poll = (await sendChecked('enablebanking-poll-auth', {
          state,
        })) as Any;
        const err = poll?.data?.error ?? poll?.error;
        if (err) throw new Error(String(err));
        onAccounts(poll?.data?.accounts ?? poll?.accounts ?? []);
      } else {
        const r = (await send('gocardless-create-web-token', {
          institutionId: bank,
          accessValidForDays: 90,
        })) as Any;
        if (r?.error || r?.error_code) throw new Error(r.error_type ?? r.error);
        window.open(r.link, '_blank');
        const poll = (await send('gocardless-poll-web-token', {
          requisitionId: r.requisitionId,
        })) as Any;
        if (poll?.error) {
          throw new Error(
            poll.error === 'timeout'
              ? t('Timed out waiting for the bank.')
              : String(poll.error),
          );
        }
        onAccounts(poll.data.accounts, poll.data.id);
      }
    } catch (e) {
      setError(String((e as Error).message));
    } finally {
      setWaiting(false);
    }
  };
  const cancel = () => {
    if (waiting) {
      void send(
        eb ? 'enablebanking-poll-auth-stop' : 'gocardless-poll-web-token-stop',
        (eb
          ? { state: localStorage.getItem('enablebanking_auth_state') ?? '' }
          : undefined) as never,
      );
    }
    onClose();
  };
  return (
    <Dialog
      opened
      onClose={cancel}
      title={t('Link your bank with {{name}}', { name: provider.name })}
      size={520}
      footer={
        <Button onClick={cancel}>
          <Trans>Cancel</Trans>
        </Button>
      }
    >
      <div className="space-y-3 text-[14px]">
        <label className="block space-y-1">
          <span className="font-semibold">
            <Trans>Choose your country:</Trans>
          </span>
          <select
            className={selectClass}
            value={country}
            onChange={e => setCountry(e.target.value)}
          >
            <option value="">
              <Trans>Select a country</Trans>
            </option>
            {COUNTRIES.map(c => (
              <option key={c} value={c}>
                {names.of(c)}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="font-semibold">
            <Trans>Choose your bank:</Trans>
          </span>
          <select
            className={selectClass}
            value={bank}
            disabled={!country || isFetching}
            onChange={e => setBank(e.target.value)}
          >
            <option value="">
              {isFetching ? t('Loading banks…') : t('Select a bank')}
            </option>
            {banks.map(b => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-[13px] text-ink-muted">
          {t(
            'A new window opens where you sign in to your bank. Keep this dialog open until it finishes.',
          )}
        </p>
        {error && <p className="text-danger">{error}</p>}
        <Button
          variant="primary"
          className="w-full"
          disabled={!bank || waiting}
          onClick={() => void authorize()}
        >
          {waiting ? t('Waiting for your bank…') : t('Link bank in browser')}
        </Button>
      </div>
    </Dialog>
  );
}
