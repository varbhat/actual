import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

export function Amount({
  value,
  role,
  muted,
}: {
  value?: number;
  role?: string;
  muted?: boolean;
}) {
  return (
    <div
      role={role}
      className={cn(
        'text-right text-[13px] tabular-nums',
        muted && 'text-ink-muted',
      )}
    >
      <span className="privacy-blur">{formatMoney(value ?? 0)}</span>
    </div>
  );
}
