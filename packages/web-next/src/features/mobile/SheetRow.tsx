import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

/** A full-width tappable row inside a bottom sheet. */
export function SheetRow({
  icon,
  children,
  onClick,
  right,
  danger,
}: {
  icon?: ReactNode;
  children: ReactNode;
  onClick: () => void;
  right?: ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] hover:bg-surface active:bg-surface-2',
        danger && 'text-danger',
      )}
    >
      {icon && <span className="shrink-0 text-primary">{icon}</span>}
      <span className="min-w-0 flex-1">{children}</span>
      {right}
    </button>
  );
}
