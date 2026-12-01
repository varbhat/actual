import { Wallet } from 'lucide-react';

import { cn } from '#components/ui/cn';

export function TypeOption({
  selected,
  onSelect,
  title,
  body,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  body: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition',
        selected
          ? 'border-primary bg-primary-soft/50'
          : 'border-line hover:border-line-strong',
      )}
    >
      <Wallet
        className={cn(
          'mt-0.5 size-4',
          selected ? 'text-primary' : 'text-ink-faint',
        )}
      />
      <span>
        <span className="block text-[13px] font-semibold">{title}</span>
        <span className="block text-xs text-ink-muted">{body}</span>
      </span>
    </button>
  );
}
