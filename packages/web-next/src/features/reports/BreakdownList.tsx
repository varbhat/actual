// YNAB Spending Breakdown list: swatch, name, proportional bar, %, amount.
import { formatMoney } from '#lib/format';

export function BreakdownList({
  rows,
  onSelect,
}: {
  rows: Array<{ key: string; name: string; value: number; color: string }>;
  /** Makes each name a link (report drill-down). */
  onSelect?: (key: string) => void;
}) {
  const total = rows.reduce((s, r) => s + Math.abs(r.value), 0) || 1;
  const max = Math.max(1, ...rows.map(r => Math.abs(r.value)));
  return (
    <ul className="space-y-2 text-[13px]">
      {rows.map(r => (
        <li
          key={r.key}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ background: r.color }}
            />
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(r.key)}
                className="truncate text-left hover:text-primary hover:underline"
              >
                {r.name}
              </button>
            ) : (
              <span className="truncate">{r.name}</span>
            )}
          </span>
          <span className="privacy-blur text-right font-semibold tabular-nums">
            <span className="privacy-blur">{formatMoney(r.value)}</span>{' '}
            <span className="font-normal text-ink-muted">
              ({((Math.abs(r.value) / total) * 100).toFixed(0)}%)
            </span>
          </span>
          <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <span
              className="block h-full rounded-full"
              style={{
                width: `${(Math.abs(r.value) / max) * 100}%`,
                background: r.color,
              }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
