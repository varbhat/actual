import type { ReactNode } from 'react';
import { useState } from 'react';

import { ChevronDown, ChevronRight } from 'lucide-react';

/** Collapsible white card in the beige inspector column (YNAB style). */
export function InspectorCard({
  title,
  right,
  children,
  defaultOpen = true,
}: {
  title: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl bg-card shadow-[0_1px_2px_rgb(20_20_50/0.06)]">
      <header className="flex items-center gap-2 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex items-center gap-1 text-[14px] font-bold"
        >
          {title}
          {open ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </button>
        <div className="ml-auto">{right}</div>
      </header>
      {open && <div className="border-t border-line px-4 py-3">{children}</div>}
    </section>
  );
}
