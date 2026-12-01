import type { ReactNode } from 'react';

import { Tooltip } from '#components/ui/Tooltip';

export function RoundArrow({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}

        onClick={onClick}
        className="grid size-8 place-items-center rounded-full border-2 border-primary text-primary transition hover:bg-primary-soft"
      >
        {children}
      </button>
    </Tooltip>
  );
}
