import type { ReactNode } from 'react';

/** A YNAB Account Settings-style section: heading, explainer, controls. */
export function Section({
  id,
  title,
  description,
  action,
  children,
}: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-6 border-b border-line py-7 last:border-b-0"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div className="min-w-0 flex-1 basis-80">
          <h2 className="text-xl font-bold">{title}</h2>
          {description && (
            <div className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              {description}
            </div>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
