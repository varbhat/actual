import { Trans, useTranslation } from 'react-i18next';

import type { OpenIdConfig } from '@actual-app/core/types/models';

import { TextInput } from '#components/ui/TextInput';

import { selectClass } from './fieldClass';

export const OPENID_PROVIDERS: Array<{
  id: string;
  name: string;
  issuer?: string;
}> = [
  {
    id: 'google',
    name: 'Google Accounts',
    issuer: 'https://accounts.google.com',
  },
  {
    id: 'microsoft',
    name: 'Microsoft Entra',
    issuer: 'https://login.microsoftonline.com/{tenant-id}/v2.0',
  },
  { id: 'auth0', name: 'Auth0', issuer: 'https://{domain}.auth0.com/' },
  {
    id: 'keycloak',
    name: 'Keycloak',
    issuer: 'https://{domain}/realms/{realm}/',
  },
  {
    id: 'passwordless',
    name: 'passwordless.id',
    issuer: 'https://api.passwordless.id',
  },
  { id: 'other', name: 'Other' },
];

export function OpenIdFields({
  value,
  onChange,
}: {
  value: OpenIdConfig;
  onChange: (v: OpenIdConfig) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="space-y-3 text-[14px]">
      <label className="block space-y-1">
        <span className="font-semibold">{t('OpenID provider')}</span>
        <select
          className={selectClass}
          value={value.selectedProvider}
          onChange={e => {
            const p = OPENID_PROVIDERS.find(x => x.id === e.target.value);
            onChange({
              ...value,
              selectedProvider: e.target.value,
              discoveryURL: p?.issuer ?? '',
              issuer: p?.issuer,
            });
          }}
        >
          {OPENID_PROVIDERS.map(p => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1">
        <span className="font-semibold">{t('Discovery URL')}</span>
        <TextInput
          value={value.discoveryURL}
          onChange={e =>
            onChange({
              ...value,
              discoveryURL: e.target.value,
              issuer: e.target.value,
            })
          }
          placeholder="https://"
        />
      </label>
      <label className="block space-y-1">
        <span className="font-semibold">{t('Client ID')}</span>
        <TextInput
          value={value.client_id}
          onChange={e => onChange({ ...value, client_id: e.target.value })}
        />
      </label>
      <label className="block space-y-1">
        <span className="font-semibold">
          <Trans>Client secret</Trans>
        </span>
        <TextInput
          type="password"
          value={value.client_secret}
          onChange={e => onChange({ ...value, client_secret: e.target.value })}
        />
      </label>
    </div>
  );
}
