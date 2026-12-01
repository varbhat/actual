import type { ReactNode } from 'react';

import { ChevronRight } from 'lucide-react';

export function EditorField({
  label,
  value,
  onClick,
  placeholder,
}: {
  label: string;
  value: ReactNode;
  onClick?: () => void;
  placeholder?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-b-0 disabled:opacity-60"
    >
      <span className="w-24 shrink-0 text-[13px] text-ink-muted">{label}</span>
      <span className="min-w-0 flex-1 truncate text-[15px]">
        {value || <span className="text-ink-faint">{placeholder}</span>}
      </span>
      {onClick && <ChevronRight className="size-4 text-ink-faint" />}
    </button>
  );
}
