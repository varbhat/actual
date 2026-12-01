import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Trans } from 'react-i18next';

import type { TransactionEntity } from '@actual-app/core/types/models';
import { CircleCheck, Lock } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { NotesWithTags } from '#components/ui/NotesWithTags';
import type { Lookups } from '#features/register/useLookups';
import { formatMoney } from '#lib/format';

/** YNAB app transaction card: payee + amount, category chip, account, notes. */
export function TransactionCard({
  tx,
  lookups,
  showAccount,
  onOpen,
  selecting = false,
  selected = false,
  onLongPress,
  onDelete,
  balance,
}: {
  tx: TransactionEntity;
  lookups: Lookups;
  showAccount: boolean;
  onOpen: () => void;
  selecting?: boolean;
  selected?: boolean;
  onLongPress?: () => void;
  /** Swipe left reveals Delete (Actual's mobile swipe-to-delete). */
  onDelete?: () => void;
  /** Running balance after this transaction (shown under the amount). */
  balance?: number;
}) {
  // Long press (~500ms) starts selection mode, like the YNAB app.
  const press = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);
  const [offset, setOffset] = useState(0);
  const drag = useRef<{ x0: number; base: number; moved: boolean } | null>(
    null,
  );
  const startPress = (e: PointerEvent) => {
    drag.current = { x0: e.clientX, base: offset, moved: false };
    if (onDelete) e.currentTarget.setPointerCapture(e.pointerId);
    fired.current = false;
    press.current = setTimeout(() => {
      fired.current = true;
      onLongPress?.();
    }, 500);
  };
  const endPress = () => {
    if (press.current) clearTimeout(press.current);
    if (drag.current?.moved) {
      fired.current = true; // swallow the click that ends a swipe
      setOffset(o => (o < -44 ? -88 : 0));
    }
    drag.current = null;
  };
  const movePress = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || !onDelete || selecting) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) < 8) return;
    d.moved = true;
    if (press.current) clearTimeout(press.current);
    setOffset(Math.min(0, Math.max(-96, d.base + dx)));
  };
  const payee = tx.payee ? lookups.payees.get(tx.payee) : null;
  const transfer = payee?.transfer_acct
    ? lookups.accounts.get(payee.transfer_acct)
    : null;
  const category = tx.category ? lookups.categories.get(tx.category) : null;
  return (
    <div className="relative overflow-hidden border-b border-line last:border-b-0">
      {onDelete && offset < 0 && (
        <button
          type="button"
          onClick={onDelete}
          className="absolute inset-y-0 right-0 w-[88px] bg-danger text-[13px] font-bold text-white"
        >
          <Trans>Delete</Trans>
        </button>
      )}
      <button
        type="button"
        aria-pressed={selecting ? selected : undefined}
        onPointerDown={startPress}
        onPointerMove={movePress}
        onPointerUp={endPress}
        onPointerLeave={endPress}
        style={{
          transform: offset ? `translateX(${offset}px)` : undefined,
          touchAction: 'pan-y',
        }}
        onContextMenu={e => {
          e.preventDefault();
          onLongPress?.();
        }}
        onClick={() => {
          if (fired.current) return;
          if (offset) return setOffset(0);
          onOpen();
        }}
        className={cn(
          'relative block w-full bg-card px-4 py-2.5 text-left transition-transform select-none active:bg-surface',
          selected && 'bg-row-selected',
        )}
      >
        <div className="flex items-baseline gap-2">
          {selecting && (
            <input
              type="checkbox"
              readOnly
              checked={selected}
              tabIndex={-1}
              className="size-4 self-center accent-[var(--color-primary)]"
            />
          )}
          <span className="min-w-0 flex-1 truncate font-semibold">
            {transfer ? transfer.name : (payee?.name ?? '')}
          </span>
          <span
            className={cn(
              'privacy-blur tabular-nums',
              tx.amount > 0 && 'text-success',
            )}
          >
            <span className="privacy-blur">{formatMoney(tx.amount)}</span>
          </span>
          {tx.reconciled ? (
            <Lock className="size-3.5 text-ink-faint" />
          ) : (
            <CircleCheck
              className={cn(
                'size-3.5',
                tx.cleared ? 'fill-[#4c9a1a] text-canvas' : 'text-ink-faint',
              )}
            />
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[12px]">
          {tx.is_parent ? (
            <span className="rounded-md bg-surface-2 px-1.5 py-0.5">
              <Trans>Split</Trans>
            </span>
          ) : category ? (
            <span className="truncate rounded-md bg-primary-soft px-1.5 py-0.5 text-primary">
              {category.name}
            </span>
          ) : transfer ? null : (
            <span className="rounded-md bg-underfunded-bg px-1.5 py-0.5 text-underfunded-ink">
              <Trans>Uncategorized</Trans>
            </span>
          )}
          {showAccount && (
            <span className="ml-auto truncate text-ink-muted">
              {lookups.accounts.get(tx.account)?.name}
            </span>
          )}
          {balance != null && (
            <span className="ml-auto shrink-0 text-ink-muted tabular-nums">
              <span className="privacy-blur">{formatMoney(balance)}</span>
            </span>
          )}
        </div>
        {tx.notes && (
          <div className="mt-0.5 truncate text-[12px] text-ink-muted">
            <NotesWithTags notes={tx.notes} compact />
          </div>
        )}
      </button>
    </div>
  );
}
