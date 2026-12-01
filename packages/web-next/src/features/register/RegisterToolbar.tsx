import type { ReactNode, Ref } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import {
  CirclePlus,
  FileUp,
  Redo2,
  RefreshCw,
  Search,
  Undo2,
  X,
} from 'lucide-react';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { redo, undo } from '#lib/undo';

import { ViewMenu } from './ViewMenu';
import type { ViewOptions } from './ViewMenu';

export function RegisterToolbar({
  onAdd,
  onImport,
  onSync,
  syncing,
  canAdd,
  search,
  onSearch,
  view,
  onView,
  canShowBalance,
  balanceShown,
  onBalance,
  onManageColumns,
  placeholder,
  filterButton,
  searchRef,
}: {
  onAdd: () => void;
  onImport?: () => void;
  onSync?: () => void;
  /** A bank sync is running (spinner, disabled). */
  syncing?: boolean;
  canAdd: boolean;
  search: string;
  onSearch: (s: string) => void;
  view: ViewOptions;
  onView: (v: ViewOptions) => void;
  canShowBalance: boolean;
  balanceShown: boolean;
  onBalance: (show: boolean) => void;
  onManageColumns: () => void;
  placeholder: string;
  filterButton?: ReactNode;
  /** Ctrl/Cmd+F focuses the search box. */
  searchRef?: Ref<HTMLInputElement>;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-1 border-b border-line px-4 py-1.5">
      <Button
        variant="ghost"
        size="sm"
        icon={<CirclePlus className="size-4" />}
        onClick={onAdd}
        disabled={!canAdd}
        title={t('Add transaction (T)')}
      >
        <Trans>Add transaction</Trans>
      </Button>
      {onImport && (
        <Button
          variant="ghost"
          size="sm"
          icon={<FileUp className="size-4" />}
          onClick={onImport}
          title={t('Import transactions (Ctrl+I)')}
        >
          <Trans>Import</Trans>
        </Button>
      )}
      {onSync && (
        <Button
          variant="ghost"
          size="sm"
          icon={
            <RefreshCw className={cn('size-4', syncing && 'animate-spin')} />
          }
          onClick={onSync}
          disabled={syncing}
          title={t('Bank sync (Ctrl+B)')}
        >
          {syncing ? <Trans>Syncing…</Trans> : <Trans>Bank sync</Trans>}
        </Button>
      )}
      {filterButton}
      <span className="mx-1 h-5 w-px bg-line" />
      <Button
        variant="ghost"
        size="sm"
        icon={<Undo2 className="size-4" />}
        onClick={() => void undo()}
      >
        <Trans>Undo</Trans>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        icon={<Redo2 className="size-4" />}
        onClick={() => void redo()}
      >
        <Trans>Redo</Trans>
      </Button>
      <div className="ml-auto flex items-center gap-2">
        <ViewMenu
          value={view}
          onChange={onView}
          canShowBalance={canShowBalance}
          balanceShown={balanceShown}
          onBalance={onBalance}
          onManageColumns={onManageColumns}
        />
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={e => onSearch(e.target.value)}
            placeholder={placeholder}
            aria-label={t('Search transactions')}
            className="h-8 w-56 rounded-lg border border-line-strong bg-canvas pr-7 pl-8 text-[13px] outline-none transition-[width] focus:w-72 focus:border-primary"
          />
          {search && (
            <button
              type="button"
              aria-label={t('Clear search')}
              onClick={() => onSearch('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 text-ink-faint hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          )}
        </label>
      </div>
    </div>
  );
}
