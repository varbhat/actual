import type { ButtonHTMLAttributes } from 'react';
import { forwardRef } from 'react';

import { Check, Clock, CreditCard } from 'lucide-react';

import { formatMoney } from '#lib/format';

import { cn } from './cn';

export type PillTone =
  | 'funded'
  | 'positive'
  | 'zero'
  | 'underfunded'
  | 'overspent'
  | 'credit';

const tones: Record<PillTone, string> = {
  funded: 'bg-funded-bg text-funded-ink',
  positive: 'bg-funded-bg text-funded-ink',
  zero: 'bg-zero-bg text-zero-ink',
  underfunded: 'bg-underfunded-bg text-underfunded-ink',
  overspent: 'bg-overspent-bg text-overspent-ink',
  credit: 'bg-underfunded-bg text-underfunded-ink',
};

/** YNAB-style rounded balance pill. Clickable when `onClick` is set. */
export const MoneyPill = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    amount: number;
    tone?: PillTone;
    /** Display only (renders a <span>), for pills inside another button. */
    readOnly?: boolean;
  }
>(function MoneyPill({ amount, tone, className, readOnly, ...rest }, ref) {
  const resolved: PillTone =
    tone ?? (amount > 0 ? 'positive' : amount < 0 ? 'overspent' : 'zero');
  const content = (
    <>
      {resolved === 'funded' && (
        <Check aria-hidden className="size-3.5" strokeWidth={3} />
      )}
      {resolved === 'underfunded' && (
        <Clock aria-hidden className="size-3.5" strokeWidth={2.5} />
      )}
      {resolved === 'credit' && (
        <CreditCard aria-hidden className="size-3.5" strokeWidth={2.5} />
      )}
      {/* Always hidden in privacy mode (desktop hides every financial number). */}
      <span className="privacy-blur">{formatMoney(amount)}</span>
    </>
  );
  if (readOnly) {
    return (
      <span
        className={cn(
          'inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[13px] font-semibold whitespace-nowrap tabular-nums',
          tones[resolved],
          className,
        )}
      >
        {content}
      </span>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[13px] font-semibold whitespace-nowrap tabular-nums transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none',
        tones[resolved],
        className,
      )}
      {...rest}
    >
      {content}
    </button>
  );
});
