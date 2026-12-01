import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Searchable multi-select checklist used in report settings.
import { ChevronDown } from 'lucide-react';

import { Popover } from '#components/ui/Popover';

export function CheckList({
  label,
  items,
  selected,
  onChange,
}: {
  label: string;
  items: Array<{ id: string; name: string }>;
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const set = new Set(selected);
  const visible = items.filter(i =>
    i.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Popover
      opened={open}
      onChange={setOpen}
      width={280}
      target={
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="flex h-8 w-full items-center justify-between rounded-lg border border-line-strong bg-canvas px-2 text-[13px]"
        >
          <span className="truncate">
            {selected.length === items.length
              ? t('All {{label}}', { label })
              : t('{{n}} selected', { n: selected.length })}
          </span>
          <ChevronDown className="size-4 text-ink-muted" />
        </button>
      }
    >
      <div className="space-y-2 text-[13px]">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder={t('Search')}
          aria-label={t('Search')}
          className="h-8 w-full rounded-lg border border-line-strong bg-canvas px-2 outline-none focus:border-primary"
        />
        <div className="flex gap-3 text-[12px] font-semibold text-primary">
          <button type="button" onClick={() => onChange(items.map(i => i.id))}>
            <Trans>Select all</Trans>
          </button>
          <button type="button" onClick={() => onChange([])}>
            <Trans>Select none</Trans>
          </button>
        </div>
        <div className="scrollbar-thin max-h-64 space-y-1 overflow-y-auto">
          {visible.map(i => (
            <label
              key={i.id}
              className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-surface"
            >
              <input
                type="checkbox"
                checked={set.has(i.id)}
                onChange={e =>
                  onChange(
                    e.target.checked
                      ? [...selected, i.id]
                      : selected.filter(x => x !== i.id),
                  )
                }
                className="size-3.5 accent-[var(--color-primary)]"
              />
              {i.name}
            </label>
          ))}
        </div>
      </div>
    </Popover>
  );
}
