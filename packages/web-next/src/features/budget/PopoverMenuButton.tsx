import type { ReactNode } from 'react';

export function MenuButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 w-full items-center rounded-lg bg-primary-soft px-3 text-left text-[13px] font-semibold text-primary hover:bg-primary-soft-hover"
    >
      {children}
    </button>
  );
}
