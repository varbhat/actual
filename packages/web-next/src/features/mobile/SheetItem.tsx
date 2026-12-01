import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

/** A full-width row in a bottom-sheet menu. */
export function SheetItem({
  icon,
  children,
  onClick,
  danger = false,
  disabled = false,
  trailing,
}: {
  icon?: ReactNode;
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 px-5 py-3.5 text-left text-[15px] active:bg-surface disabled:opacity-40',
        danger ? 'text-danger' : 'text-ink',
      )}
    >
      {icon && (
        <span
          className={cn('shrink-0', danger ? 'text-danger' : 'text-primary')}
        >
          {icon}
        </span>
      )}
      <span className="flex-1">{children}</span>
      {trailing}
    </button>
  );
}
