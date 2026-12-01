import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { ChevronDown, ChevronUp } from 'lucide-react';

import { Popover } from '#components/ui/Popover';
import { BalanceHistory } from '#features/register/BalanceHistory';
import { useNote } from '#lib/data';
import type { AccountBalance } from '#lib/data';
import { formatMoney } from '#lib/format';
import { useSyncedPref } from '#lib/prefs';

/** Desktop's redesigned-sidebar hover card: balances, last sync, note, balance history. */
export function AccountHoverCard({
  account,
  balance,
  children,
}: {
  account: AccountEntity;
  balance?: AccountBalance;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { data: note } = useNote(open ? `account-${account.id}` : null);
  const [history, setHistory] = useSyncedPref(
    `side-nav.show-balance-history-${account.id}` as never,
  );
  // A right-click opens the row's context menu; keep the hover card out of
  // its way until the pointer leaves the row.
  const blocked = useRef(false);
  const show = () => {
    clearTimeout(timer.current);
    if (blocked.current) return;
    timer.current = setTimeout(() => setOpen(true), 500);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 150);
  };
  const block = () => {
    blocked.current = true;
    clearTimeout(timer.current);
    setOpen(false);
  };
  return (
    <Popover
      opened={open}
      onChange={setOpen}
      position="right-start"
      width={300}
      trapFocus={false}
      target={
        <div
          onMouseEnter={show}
          onMouseLeave={() => {
            blocked.current = false;
            hide();
          }}
          onContextMenu={block}
        >
          {children}
        </div>
      }
    >
      <div
        onMouseEnter={show}
        onMouseLeave={hide}
        className="space-y-2 text-[13px]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-bold">{account.name}</span>
          <button
            type="button"
            aria-label={t('Toggle balance history')}
            onClick={() =>
              setHistory((history === 'true' ? 'false' : 'true') as never)
            }
            className="rounded p-1 text-ink-muted hover:bg-surface"
          >
            {history === 'true' ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
        </div>
        <dl className="grid grid-cols-2 gap-y-0.5 tabular-nums">
          <dt className="text-ink-muted">
            <Trans>Cleared</Trans>
          </dt>
          <dd className="privacy-blur text-right">
            <span className="privacy-blur">
              {formatMoney(balance?.cleared ?? 0)}
            </span>
          </dd>
          <dt className="text-ink-muted">
            <Trans>Uncleared</Trans>
          </dt>
          <dd className="privacy-blur text-right">
            <span className="privacy-blur">
              {formatMoney(balance?.uncleared ?? 0)}
            </span>
          </dd>
          <dt className="font-semibold">
            <Trans>Balance</Trans>
          </dt>
          <dd className="privacy-blur text-right font-semibold">
            <span className="privacy-blur">
              {formatMoney(balance?.balance ?? 0)}
            </span>
          </dd>
        </dl>
        {account.last_sync && (
          <p className="text-[12px] text-ink-muted">
            <Trans>
              Last synced{' '}
              {{ when: new Date(Number(account.last_sync)).toLocaleString() }}
            </Trans>
          </p>
        )}
        {history === 'true' && <BalanceHistory accountId={account.id} />}
        {note && (
          <p className="border-t border-line pt-2 text-[12px] whitespace-pre-wrap text-ink-muted">
            {note}
          </p>
        )}
      </div>
    </Popover>
  );
}
