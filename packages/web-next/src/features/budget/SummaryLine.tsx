import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';
import { formatMoney } from '#lib/format';

export function SummaryLine({
  label,
  value,
  strong,
  sign,
}: {
  label: ReactNode;
  value: number;
  strong?: boolean;
  sign?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between py-1 text-[13px]',
        strong && 'mt-1 border-t border-line pt-2 font-bold',
      )}
    >
      <span className={strong ? undefined : 'text-ink-muted'}>{label}</span>
      <span className="tabular-nums">
        <span className="privacy-blur">{formatMoney(value, { sign })}</span>
      </span>
    </div>
  );
}
