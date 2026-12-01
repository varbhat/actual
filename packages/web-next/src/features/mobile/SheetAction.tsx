import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

/** Full-width row button inside a bottom sheet. */
export function SheetAction({
  icon,
  children,
  onClick,
  danger,
}: {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 border-t border-line px-4 py-3.5 text-left text-[15px] font-semibold',
        danger ? 'text-danger' : 'text-ink',
      )}
    >
      <span
        className={cn(
          'grid size-8 place-items-center rounded-full',
          danger ? 'bg-danger-soft' : 'bg-primary-soft text-primary',
        )}
      >
        {icon}
      </span>
      {children}
    </button>
  );
}
