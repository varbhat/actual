import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Actual's select-linked-accounts: map bank accounts to new or existing accounts.
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { DateInput } from '#components/ui/DateInput';
import { Dialog } from '#components/ui/Dialog';
import { toast } from '#components/ui/Toast';
import { selectClass } from '#features/settings/fieldClass';
import { send } from '#lib/backend';
import { useAccounts } from '#lib/data';
import { formatMoney } from '#lib/format';

import type { ExternalAccount, Provider } from './providers';

export type LinkRequest = {
  provider: Provider;
  accounts: ExternalAccount[];
  requisitionId?: string;
  upgradingId?: string;
};

export function LinkAccountsDialog({
  request,
  onClose,
}: {
  request: LinkRequest | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: accounts = [] } = useAccounts();
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [startDate, setStartDate] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!request) return;
    const init: Record<string, string> = {};
    for (const ext of request.accounts) {
      const existing = accounts.find(a => a.account_id === ext.account_id);
      init[ext.account_id] = existing
        ? existing.id
        : request.upgradingId && request.accounts.length === 1
          ? request.upgradingId
          : '';
    }
    setChoice(init);
    // accounts is read only for the initial guess
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);
  if (!request) return null;
  const link = async () => {
    setBusy(true);
    try {
      for (const ext of request.accounts) {
        const c = choice[ext.account_id];
        if (!c) continue;
        const base = {
          upgradingId: c === 'new' || c === 'new-off' ? undefined : c,
          offBudget: c === 'new-off',
          startingDate: startDate || undefined,
        };
        const payload =
          request.provider.id === 'goCardless'
            ? { ...base, requisitionId: request.requisitionId, account: ext }
            : { ...base, externalAccount: ext };
        await send(request.provider.link as never, payload as never);
      }
      await queryClient.invalidateQueries();
      toast(t('Accounts linked'), { tone: 'success' });
      onClose();
    } catch (e) {
      toast(String((e as Error).message), { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Link accounts')}
      size={720}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={busy || !Object.values(choice).some(Boolean)}
            onClick={() => void link()}
          >
            <Trans>Link accounts</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px]">
        <p className="text-ink-muted">
          {t(
            'Choose which account in Actual each bank account should sync into.',
          )}
        </p>
        <div className="divide-y divide-line rounded-xl border border-line">
          {request.accounts.map(ext => (
            <div
              key={ext.account_id}
              className="grid grid-cols-[1fr_120px_240px] items-center gap-3 px-3 py-2"
            >
              <div className="min-w-0">
                <div className="truncate font-semibold">{ext.name}</div>
                <div className="truncate text-[12px] text-ink-muted">
                  {ext.institution}
                </div>
              </div>
              <div className="text-right tabular-nums">
                {typeof ext.balance === 'number'
                  ? formatMoney(Math.round(ext.balance * 100))
                  : ''}
              </div>
              <select
                aria-label={t('Link {{name}} to', { name: ext.name })}
                className={selectClass}
                value={choice[ext.account_id] ?? ''}
                onChange={e =>
                  setChoice({ ...choice, [ext.account_id]: e.target.value })
                }
              >
                <option value="">{t("Don't link")}</option>
                <option value="new">
                  <Trans>Create new account</Trans>
                </option>
                <option value="new-off">
                  {t('Create new account (off budget)')}
                </option>
                <optgroup label={t('Existing accounts')}>
                  {accounts
                    .filter(a => !a.closed)
                    .map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
          ))}
        </div>
        <label className="flex items-center gap-2">
          <Trans>Import transactions starting from</Trans>
          <DateInput
            value={startDate}
            onChange={v => setStartDate(v)}
            className="h-8 rounded-lg border border-line-strong bg-canvas px-2"
          />
          <span className="text-[12px] text-ink-muted">
            {t('(optional; defaults to 90 days)')}
          </span>
        </label>
      </div>
    </Dialog>
  );
}
