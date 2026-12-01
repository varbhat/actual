import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type {
  AccountEntity,
  AccountGroupEntity,
} from '@actual-app/core/types/models';
import { Link } from '@tanstack/react-router';
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react';

import { Amount } from '#components/shell/SidebarAmount';
import { Tooltip } from '#components/ui/Tooltip';
import { useAccountBalances, useAccountGroups, useAccounts } from '#lib/data';
import { useLocalState } from '#lib/ui-state';
import { useAutoFocus } from '#lib/useAutoFocus';

import { buildAccountSide, filterSidebarTree } from './accountTree';
import type { SidebarAccountSide, SidebarAccountTree } from './accountTree';
import { TreeAccountRow } from './TreeAccountRow';
import { TreeGroup } from './TreeGroup';
import { useSyncingAccountIds } from './useSyncingAccountIds';

const iconButton =
  'rounded-md p-1 text-shell-muted hover:bg-shell-hover hover:text-shell-text disabled:opacity-40';

/**
 * The sidebar's account tree: on/off
 * budget sides with ungrouped accounts then groups, find account, expand or
 * collapse all, drag to reorder/regroup, sync dots and a failed-sync rollup.
 */
export function AccountTree() {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { data: rawGroups = [] } = useAccountGroups();
  const { data: balances } = useAccountBalances();
  const syncing = useSyncingAccountIds();
  const [collapsed, setCollapsed] = useLocalState<Record<string, boolean>>(
    'sidebar-tree-collapsed',
    { closed: true },
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useAutoFocus<HTMLInputElement>(searchOpen);
  const groups = [...rawGroups].sort(
    (a, b) => a.sort_order - b.sort_order,
  ) as AccountGroupEntity[];
  const open = accounts.filter(a => !a.closed);
  const tree: SidebarAccountTree = {
    onBudget: buildAccountSide(
      open.filter(a => !a.offbudget),
      groups,
    ),
    offBudget: buildAccountSide(
      open.filter(a => a.offbudget),
      groups,
    ),
    closed: accounts.filter(a => a.closed),
  };
  const q = query.trim().toLowerCase();
  const searching = q !== '';
  const visible = filterSidebarTree(tree, q);
  const showSyncDot = open.some(a => a.bank != null);
  const keys = [
    'side:onbudget',
    'side:offbudget',
    'closed',
    ...groups.map(g => `group:${g.id}`),
  ];
  const isOpen = (key: string) => searching || !collapsed[key];
  const allOpen = keys.every(k => !collapsed[k]);
  const toggle = (key: string) =>
    setCollapsed({ ...collapsed, [key]: !collapsed[key] });
  const total = (list: AccountEntity[]) =>
    list.reduce((s, a) => s + (balances?.get(a.id)?.balance ?? 0), 0);
  const row = (a: AccountEntity, nested = false) => (
    <li key={a.id}>
      <TreeAccountRow
        account={a}
        balance={balances?.get(a.id)}
        showSyncDot={showSyncDot}
        syncing={syncing.has(a.id)}
        nested={nested}
      />
    </li>
  );
  const side = (
    key: 'onbudget' | 'offbudget',
    title: string,
    s: SidebarAccountSide,
    full: SidebarAccountSide,
  ) => {
    if (!full.accountCount || (searching && !s.buckets.length)) return null;
    const sideOpen = isOpen(`side:${key}`);
    return (
      <section className="mt-3">
        <div className="flex items-center gap-1.5 px-1 py-1 text-[11px] font-bold tracking-[0.08em] text-shell-muted uppercase">
          <button
            type="button"
            aria-expanded={sideOpen}
            onClick={() => toggle(`side:${key}`)}
            className="hover:text-shell-text"
          >
            {sideOpen ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
          </button>
          <Link
            to="/accounts/$accountId"
            params={{ accountId: key }}
            className="truncate hover:text-shell-text hover:underline"
          >
            {title}
          </Link>
          <Amount
            value={total(full.buckets.flatMap(b => b.accounts))}
            className="ml-auto text-[12px] tracking-normal normal-case"
          />
        </div>
        {full.failedCount > 0 && (
          <Link
            to="/bank-sync"
            className="mx-1 mb-1 flex items-center gap-1.5 rounded-md bg-progress-overspent/20 px-2 py-1 text-[12px] text-shell-text hover:bg-progress-overspent/30"
          >
            <TriangleAlert className="size-3.5 text-progress-overspent" />
            {full.failedCount === 1
              ? t('1 account needs attention')
              : t('{{count}} accounts need attention', {
                  count: full.failedCount,
                })}
          </Link>
        )}
        {sideOpen &&
          s.buckets.map(bucket =>
            bucket.group ? (
              <TreeGroup
                key={bucket.group.id}
                groupId={bucket.group.id}
                name={bucket.group.name}
                total={total(bucket.accounts)}
                failedCount={bucket.failedCount}
                open={isOpen(`group:${bucket.group.id}`)}
                onToggle={() => toggle(`group:${bucket.group!.id}`)}
              >
                {bucket.accounts.map(a => row(a, true))}
              </TreeGroup>
            ) : (
              <ul key="ungrouped" className="space-y-0.5">
                {bucket.accounts.map(a => row(a))}
              </ul>
            ),
          )}
      </section>
    );
  };
  return (
    <div>
      <div className="flex items-center gap-0.5 px-1 pt-1">
        <span className="flex-1 text-[12px] font-semibold text-shell-muted">
          <Trans>Accounts</Trans>
        </span>
        <Tooltip
          label={allOpen ? t('Collapse all groups') : t('Expand all groups')}
        >
          <button
            type="button"
            disabled={searching}
            className={iconButton}
            aria-label={
              allOpen ? t('Collapse all groups') : t('Expand all groups')
            }

            onClick={() =>
              setCollapsed(
                allOpen ? Object.fromEntries(keys.map(k => [k, true])) : {},
              )
            }
          >
            {allOpen ? (
              <ChevronsDownUp className="size-4" />
            ) : (
              <ChevronsUpDown className="size-4" />
            )}
          </button>
        </Tooltip>
        <Tooltip label={t('Find account')}>
          <button
            type="button"
            className={iconButton}
            aria-label={t('Find account')}

            aria-pressed={searchOpen}
            onClick={() => {
              setSearchOpen(!searchOpen);
              setQuery('');
            }}
          >
            <Search className="size-4" />
          </button>
        </Tooltip>
      </div>
      {searchOpen && (
        <div className="relative mx-1 mt-1">
          <input
            ref={searchRef}
            type="search"
            aria-label={t('Find account')}
            placeholder={t('Find account')}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') {
                setSearchOpen(false);
                setQuery('');
              }
            }}
            className="h-8 w-full rounded-lg bg-shell-button px-2 pr-7 text-[13px] text-shell-text placeholder:text-shell-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label={t('Clear search')}
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-1.5 -translate-y-1/2 text-shell-muted"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}
      {side('onbudget', t('On budget'), visible.onBudget, tree.onBudget)}
      {side('offbudget', t('Off budget'), visible.offBudget, tree.offBudget)}
      {visible.closed.length > 0 && (
        <section className="mt-3">
          <button
            type="button"
            aria-expanded={isOpen('closed')}
            onClick={() => toggle('closed')}
            className="flex w-full items-center gap-1.5 px-1 py-1 text-[11px] font-bold tracking-[0.08em] text-shell-muted uppercase hover:text-shell-text"
          >
            {isOpen('closed') ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
            <Trans>Closed accounts</Trans>
            <span className="ml-auto rounded-full bg-shell-button px-1.5 text-[10px] tracking-normal">
              {visible.closed.length}
            </span>
          </button>
          {isOpen('closed') && (
            <ul className="space-y-0.5">{visible.closed.map(a => row(a))}</ul>
          )}
        </section>
      )}
      {searching &&
        !visible.onBudget.buckets.length &&
        !visible.offBudget.buckets.length &&
        !visible.closed.length && (
          <p className="px-2 py-3 text-[12px] text-shell-muted">
            <Trans>No accounts match.</Trans>
          </p>
        )}
    </div>
  );
}
