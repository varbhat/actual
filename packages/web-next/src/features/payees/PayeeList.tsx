import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { PayeeEntity } from '@actual-app/core/types/models';
import { ChevronDown, Search, Star } from 'lucide-react';

import { cn } from '#components/ui/cn';

export function PayeeList({
  payees,
  accountsById,
  ruleCounts,
  selected,
  onToggle,
  onToggleAll,
  search,
  onSearch,
  orphaned,
}: {
  payees: PayeeEntity[];
  accountsById: Map<string, { name: string }>;
  ruleCounts: Map<string, number>;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[], on: boolean) => void;
  search: string;
  onSearch: (s: string) => void;
  /** Ids of payees with no transactions (payees-get-orphaned). */
  orphaned?: Set<string>;
}) {
  const [onlyUnused, setOnlyUnused] = useState(false);
  const { t } = useTranslation();
  const q = search.trim().toLowerCase();
  const label = (p: PayeeEntity) =>
    p.transfer_acct
      ? (accountsById.get(p.transfer_acct)?.name ?? p.name)
      : p.name;
  const visible = payees.filter(
    p =>
      (!onlyUnused || orphaned?.has(p.id)) &&
      (!q || label(p).toLowerCase().includes(q)),
  );
  const regular = visible
    .filter(p => !p.transfer_acct)
    .sort((a, b) => a.name.localeCompare(b.name));
  const transfers = visible.filter(p => p.transfer_acct);
  const section = (title: string, list: PayeeEntity[]) => {
    const ids = list.map(p => p.id);
    const all = ids.length > 0 && ids.every(id => selected.has(id));
    return (
      <div key={title} className="mb-2">
        <label className="flex items-center gap-2 px-2 py-1.5 text-[13px] font-semibold">
          <ChevronDown className="size-3.5 text-ink-muted" />
          <input
            type="checkbox"
            checked={all}
            onChange={e => onToggleAll(ids, e.target.checked)}
            className="size-3.5 accent-[var(--color-primary)]"
          />
          {title}{' '}
          <span className="font-normal text-ink-faint">({list.length})</span>
        </label>
        <ul>
          {list.map(p => (
            <li key={p.id}>
              <label
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-2 pl-7 text-[13px]',
                  selected.has(p.id) ? 'bg-row-selected' : 'hover:bg-surface',
                )}
              >
                <input
                  type="checkbox"
                  checked={selected.has(p.id)}
                  onChange={() => onToggle(p.id)}
                  className="size-3.5 accent-[var(--color-primary)]"
                />
                <span className="min-w-0 flex-1 truncate">{label(p)}</span>
                {p.favorite && (
                  <Star
                    aria-label={t('Favorite')}
                    className="size-3.5 fill-current text-underfunded-bg"
                  />
                )}
                {(ruleCounts.get(p.id) ?? 0) > 0 && (
                  <span className="rounded-full bg-primary-soft px-1.5 text-[11px] font-semibold text-primary">
                    {ruleCounts.get(p.id) === 1
                      ? t('1 rule')
                      : t('{{count}} rules', { count: ruleCounts.get(p.id) })}
                  </span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <div className="flex h-full flex-col">
      <label className="relative m-3 block">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-faint" />
        <input
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder={t('Search payees')}
          aria-label={t('Search payees')}
          className="h-9 w-full rounded-lg border border-line-strong bg-canvas pr-3 pl-8 text-[13px] outline-none focus:border-primary"
        />
      </label>
      {orphaned && orphaned.size > 0 && (
        <button
          type="button"
          onClick={() => setOnlyUnused(o => !o)}
          className="mx-3 -mt-1 mb-2 text-left text-[12px] font-semibold text-primary hover:underline"
        >
          {onlyUnused
            ? t('Show all payees')
            : t('Show {{count}} unused payees', { count: orphaned.size })}
        </button>
      )}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-1 pb-3">
        {section(t('Payees'), regular)}
        {transfers.length > 0 && section(t('Transfer payees'), transfers)}
      </div>
    </div>
  );
}
