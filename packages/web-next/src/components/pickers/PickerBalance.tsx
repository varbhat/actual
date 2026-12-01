import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

export function Balance({ amount }: { amount: number }) {
  return (
    <span
      className={cn(
        'text-[12px] font-semibold tabular-nums',
        amount > 0
          ? 'text-[#4c8a12]'
          : amount < 0
            ? 'text-danger'
            : 'text-ink-faint',
      )}
    >
      <span className="privacy-blur">{formatMoney(amount)}</span>
    </span>
  );
}
