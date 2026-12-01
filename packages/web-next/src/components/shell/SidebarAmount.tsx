import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

export function Amount({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  if (value < 0) {
    return (
      <span
        className={cn(
          'rounded-full bg-overspent-bg px-1.5 text-[12px] font-semibold text-overspent-ink tabular-nums',
          className,
        )}
      >
        <span className="privacy-blur">{formatMoney(value)}</span>
      </span>
    );
  }
  return (
    <span
      className={cn('text-[12px] text-shell-text/90 tabular-nums', className)}
    >
      <span className="privacy-blur">{formatMoney(value)}</span>
    </span>
  );
}
