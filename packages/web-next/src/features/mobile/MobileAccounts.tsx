import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { AccountEntity } from '@actual-app/core/types/models';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  CirclePlus,
  EllipsisVertical,
  Landmark,
  Plus,
} from 'lucide-react';

import { AddAccountDialog } from '#features/accounts/AddAccountDialog';
import { useAccountBalances, useAccounts } from '#lib/data';
import { formatMoney } from '#lib/format';
import { useLocalState } from '#lib/ui-state';

import { AccountCard } from './AccountCard';
import { MobileHeader } from './MobileHeader';
import { PullToRefresh } from './PullToRefresh';
import { ReorderAccountsSheet } from './ReorderAccountsSheet';
import { Sheet } from './Sheet';
import { SheetItem } from './SheetItem';

/** YNAB app Accounts tab, with Actual's sections (On budget / Off budget / Closed). */
export function MobileAccounts() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: accounts = [] } = useAccounts();
  const { data: balances } = useAccountBalances();
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [closedOpen, setClosedOpen] = useLocalState(
    'mobile-accounts-closed-open',
    false,
  );
  const bal = (id: string) => balances?.get(id)?.balance ?? 0;
  const open = accounts.filter(a => !a.closed);
  const sections: Array<{ id: string; title: string; list: AccountEntity[] }> =
    [
      {
        id: 'onbudget',
        title: t('On budget'),
        list: open.filter(a => !a.offbudget),
      },
      {
        id: 'offbudget',
        title: t('Off budget'),
        list: open.filter(a => a.offbudget),
      },
    ];
  const closed = accounts.filter(a => a.closed);
  const total = (list: AccountEntity[]) =>
    list.reduce((n, a) => n + bal(a.id), 0);
  const headerBtn = 'rounded-full p-2 hover:bg-shell-hover';
  return (
    <div className="flex h-full flex-col">
      <MobileHeader
        title={t('Accounts')}
        actions={
          <>
            <button
              type="button"
              aria-label={t('Add account')}
              onClick={() => setAdding(true)}
              className={headerBtn}
            >
              <Plus className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t('More actions')}
              onClick={() => setMenu(true)}
              className={headerBtn}
            >
              <EllipsisVertical className="size-5" />
            </button>
          </>
        }
      />
      <PullToRefresh className="pb-28">
        <Link
          to="/accounts"
          search={{ all: true }}
          className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm"
        >
          <Landmark className="size-5 text-primary" />
          <span className="flex-1 font-semibold">
            <Trans>All accounts</Trans>
          </span>
          <span className="font-semibold tabular-nums">
            <span className="privacy-blur">{formatMoney(total(open))}</span>
          </span>
          <ChevronRight className="size-4 text-ink-faint" />
        </Link>
        {sections.map(s =>
          s.list.length ? (
            <section key={s.id} className="mx-3 mt-4">
              <Link
                to="/accounts/$accountId"
                params={{ accountId: s.id }}
                className="flex justify-between px-1 pb-1 text-[13px] font-semibold text-ink-muted"
              >
                <span>{s.title}</span>
                <span className="tabular-nums">
                  <span className="privacy-blur">
                    {formatMoney(total(s.list))}
                  </span>
                </span>
              </Link>
              <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
                {s.list.map(a => (
                  <AccountCard key={a.id} account={a} balance={bal(a.id)} />
                ))}
              </div>
            </section>
          ) : null,
        )}
        {closed.length > 0 && (
          <section className="mx-3 mt-4">
            <button
              type="button"
              aria-expanded={closedOpen}
              onClick={() => setClosedOpen(!closedOpen)}
              className="flex w-full items-center gap-1 px-1 pb-1 text-[13px] font-semibold text-ink-muted"
            >
              {closedOpen ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
              <Trans>Closed accounts</Trans>
              <span className="ml-auto rounded-full bg-surface-2 px-2 text-[11px]">
                {closed.length}
              </span>
            </button>
            {closedOpen && (
              <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
                {closed.map(a => (
                  <AccountCard key={a.id} account={a} balance={bal(a.id)} />
                ))}
              </div>
            )}
          </section>
        )}
        <div className="mx-3 mt-4 space-y-2">
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-soft py-3 font-semibold text-primary"
          >
            <CirclePlus className="size-5" /> <Trans>Add account</Trans>
          </button>
          <Link
            to="/bank-sync"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-soft py-3 font-semibold text-primary"
          >
            <Landmark className="size-5" /> <Trans>Bank sync</Trans>
          </Link>
        </div>
      </PullToRefresh>
      <AddAccountDialog opened={adding} onClose={() => setAdding(false)} />
      <Sheet opened={menu} onClose={() => setMenu(false)} title={t('Accounts')}>
        <div className="pb-6">
          <SheetItem
            icon={<ArrowUpDown className="size-5" />}
            onClick={() => {
              setMenu(false);
              setReordering(true);
            }}
          >
            <Trans>Reorder accounts</Trans>
          </SheetItem>
          <SheetItem
            icon={<Landmark className="size-5" />}
            onClick={() => {
              setMenu(false);
              void navigate({ to: '/bank-sync' });
            }}
          >
            <Trans>Bank sync</Trans>
          </SheetItem>
        </div>
      </Sheet>
      <ReorderAccountsSheet
        opened={reordering}
        onClose={() => setReordering(false)}
        accounts={open}
      />
    </div>
  );
}
