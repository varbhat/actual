import type { ReactNode } from 'react';

/** White rounded card used on YNAB-style mobile detail pages. */
export function MobileCard({
  title,
  right,
  children,
}: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mx-3 mt-3 overflow-hidden rounded-2xl bg-card shadow-sm">
      {title && (
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
            {title}
          </h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}
