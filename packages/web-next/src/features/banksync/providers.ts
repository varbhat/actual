// Actual's built-in bank sync providers. Everything goes through the sync
// server; this file only maps provider → handlers, secrets and account shape.
import { send } from '#lib/backend';

export type ProviderId =
  | 'goCardless'
  | 'simpleFin'
  | 'pluggyai'
  | 'akahu'
  | 'enableBanking';

export type ExternalAccount = {
  account_id: string;
  name: string;
  institution?: string;
  orgDomain?: string | null;
  orgId?: string;
  balance?: number;
  [k: string]: unknown;
};

export type SecretField = {
  name: string;
  label: string;
  secret?: boolean;
  multiline?: boolean;
};

export type Provider = {
  id: ProviderId;
  name: string;
  description: string;
  status: string;
  fields: SecretField[];
  /** For providers that list accounts directly (no browser authorization). */
  fetchAccounts?: () => Promise<ExternalAccount[]>;
  link: string;
};

// oxlint-disable-next-line typescript/no-explicit-any -- provider payloads are untyped server JSON
type Any = Record<string, any>;

function fail(r: Any) {
  if (r?.error_code) throw new Error(r.reason || r.error_code);
  if (r?.error) throw new Error(r.reason || r.error);
}

export const PROVIDERS: Provider[] = [
  {
    id: 'goCardless',
    name: 'GoCardless',
    description: 'Bank Account Data for banks in the EU and UK.',
    status: 'gocardless-status',
    fields: [
      { name: 'gocardless_secretId', label: 'Secret ID' },
      { name: 'gocardless_secretKey', label: 'Secret key', secret: true },
    ],
    link: 'gocardless-accounts-link',
  },
  {
    id: 'simpleFin',
    name: 'SimpleFIN',
    description: 'Bridge for banks in North America.',
    status: 'simplefin-status',
    fields: [{ name: 'simplefin_token', label: 'Setup token', secret: true }],
    fetchAccounts: async () => {
      const r = (await send('simplefin-accounts')) as Any;
      fail(r);
      return (r.accounts ?? []).map((a: Any) => ({
        account_id: a.id,
        name: a.name,
        institution: a.org?.name,
        orgDomain: a.org?.domain,
        orgId: a.org?.id,
        balance: a.balance,
      }));
    },
    link: 'simplefin-accounts-link',
  },
  {
    id: 'pluggyai',
    name: 'Pluggy.ai',
    description: 'Open finance for banks in Brazil.',
    status: 'pluggyai-status',
    fields: [
      { name: 'pluggyai_clientId', label: 'Client ID' },
      { name: 'pluggyai_clientSecret', label: 'Client secret', secret: true },
      {
        name: 'pluggyai_itemIds',
        label: 'Item IDs (comma separated)',
        multiline: true,
      },
    ],
    fetchAccounts: async () => {
      const r = (await send('pluggyai-accounts')) as Any;
      fail(r);
      return (r.accounts ?? []).map((a: Any) => ({
        account_id: a.id,
        name: `${String(a.name).trim()} - ${a.type === 'BANK' ? a.taxNumber : a.owner}`,
        institution: a.name,
        orgDomain: null,
        orgId: a.id,
        balance:
          a.type === 'BANK'
            ? a.bankData.automaticallyInvestedBalance +
              a.bankData.closingBalance
            : a.balance,
      }));
    },
    link: 'pluggyai-accounts-link',
  },
  {
    id: 'akahu',
    name: 'Akahu',
    description: 'Open banking for New Zealand.',
    status: 'akahu-status',
    fields: [
      { name: 'akahu_appToken', label: 'App token', secret: true },
      { name: 'akahu_userToken', label: 'User token', secret: true },
    ],
    fetchAccounts: async () => {
      const r = (await send('akahu-accounts')) as Any;
      fail(r);
      return (r.accounts ?? []).map((a: Any) => ({
        ...a,
        account_id: a._id,
        name: a.name,
        institution: a.connection?.name,
        orgDomain: null,
        orgId: a.connection?._id,
        balance: a.balance?.current,
      }));
    },
    link: 'akahu-accounts-link',
  },
  {
    id: 'enableBanking',
    name: 'Enable Banking',
    description: 'PSD2 open banking across Europe.',
    status: 'enablebanking-status',
    fields: [
      { name: 'applicationId', label: 'Application ID' },
      {
        name: 'secretKey',
        label: 'Private key (PEM)',
        secret: false,
        multiline: true,
      },
    ],
    link: 'enablebanking-accounts-link',
  },
];

export function providerOf(source: string | null | undefined) {
  return PROVIDERS.find(p => p.id === source);
}
