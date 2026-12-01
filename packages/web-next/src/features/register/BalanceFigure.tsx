import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

export function Figure({ value, label }: { value: number; label: string }) {
  return (
    <div className="leading-tight">
      <div
        className={cn(
          'text-[18px] font-bold tabular-nums',
          value > 0 ? 'text-[#3f8a10]' : value < 0 ? 'text-ink' : 'text-ink',
        )}
      >
        <span className="privacy-blur">{formatMoney(value)}</span>
      </div>
      <div className="text-[11px] text-ink-muted">{label}</div>
    </div>
  );
}
