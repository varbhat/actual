import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

export function Stat({
  label,
  value,
  tone,
  swatch,
}: {
  label: ReactNode;
  value: ReactNode;
  tone?: 'positive' | 'negative' | 'neutral';
  swatch?: string;
}) {
  return (
    // Values sit on a shared baseline even when a neighbour's label wraps.
    <div className="flex h-full min-w-0 flex-col justify-between">
      <div className="flex items-center gap-1.5 text-[12px] leading-tight text-ink-muted">
        {swatch && (
          <span
            className="size-2.5 shrink-0 rounded-[2px]"
            style={{ background: swatch }}
          />
        )}
        {label}
      </div>
      <div
        className={cn(
          'privacy-blur truncate text-[15px] font-semibold tabular-nums',
          tone === 'positive' && 'text-success',
          tone === 'negative' && 'text-danger',
          tone === 'neutral' && 'text-ink-muted',
        )}
      >
        {value}
      </div>
    </div>
  );
}
