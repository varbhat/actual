import { useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

// Full-screen picker (YNAB app payee / category / account pickers).
import { ArrowLeft, Check, Search } from 'lucide-react';

import type { ComboOption } from '#components/pickers/Combobox';
import { cn } from '#components/ui/cn';
import { useAutoFocus } from '#lib/useAutoFocus';

export function FullPicker({
  title,
  options,
  value,
  onPick,
  onClose,
  onCreate,
  placeholder,
  top,
  inline = false,
}: {
  title: string;
  options: ComboOption[];
  value: string | null;
  onPick: (v: string) => void;
  onClose: () => void;
  onCreate?: (name: string) => void;
  placeholder?: string;
  /** Content above the list (e.g. YNAB's "Near you" location card). */
  top?: ReactNode;
  /**
   * Render in place instead of portalling to <body>: needed when opened from
   * inside a popover or dialog, so taps in the picker don't count as
   * "outside" (closing it) and its focus trap allows typing in the search.
   */
  inline?: boolean;
}) {
  const focusRef = useAutoFocus<HTMLInputElement>();
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const visible = options.filter(
    o =>
      !needle ||
      `${o.label} ${o.keywords ?? ''} ${o.group ?? ''}`
        .toLowerCase()
        .includes(needle),
  );
  const groups = new Map<string, ComboOption[]>();
  for (const o of visible) {
    groups.set(o.group ?? '', [...(groups.get(o.group ?? '') ?? []), o]);
  }
  const exact = options.some(o => o.label.toLowerCase() === needle);
  const picker = (
    <div className="fixed inset-0 z-[460] flex flex-col bg-band text-ink">
      <header className="flex items-center gap-2 bg-card px-2 py-2 shadow-sm">
        <button
          type="button"
          aria-label={t('Back')}
          onClick={onClose}
          className="rounded-full p-2 text-primary"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h2 className="text-lg font-bold">{title}</h2>
      </header>
      <div className="px-3 py-2">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            ref={focusRef}
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={placeholder ?? t('Search')}
            className="h-11 w-full rounded-xl border border-line bg-canvas pr-3 pl-9 text-[15px] outline-none focus:border-primary"
          />
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
        {top}
        {onCreate && needle && !exact && (
          <button
            type="button"
            onClick={() => onCreate(q.trim())}
            className="mb-2 w-full rounded-xl bg-card px-4 py-3 text-left font-semibold text-primary shadow-sm"
          >
            {t('Create "{{name}}"', { name: q.trim() })}
          </button>
        )}
        {[...groups.entries()].map(([group, list]) => (
          <section key={group} className="mb-3">
            {group && (
              <h3 className="px-2 pb-1 text-[12px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                {group}
              </h3>
            )}
            <ul className="overflow-hidden rounded-2xl bg-card shadow-sm">
              {list.map(o => (
                <li
                  key={o.value}
                  className="border-b border-line last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => onPick(o.value)}
                    className={cn(
                      'flex w-full items-center gap-3 px-4 py-3 text-left text-[15px]',
                      o.value === value && 'bg-row-selected',
                    )}
                  >
                    {o.icon}
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {o.right}
                    {o.value === value && (
                      <Check className="size-4 text-primary" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
  return inline ? picker : createPortal(picker, document.body);
}
