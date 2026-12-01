import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

/** One choice inside a formula badge picker. */
export function FormulaBadgeOption({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        'block w-full rounded-lg px-2 py-1.5 text-left text-[13px] text-ink hover:bg-surface',
        selected && 'bg-primary-soft font-semibold hover:bg-primary-soft',
      )}
    >
      {children}
    </button>
  );
}
