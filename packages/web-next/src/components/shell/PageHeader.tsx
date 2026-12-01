import type { ReactNode } from 'react';

export function PageHeader({
  title,
  subtitle,
  actions,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex min-h-[72px] shrink-0 flex-wrap items-center gap-4 border-b border-line px-6 py-3">
      <div className="min-w-0">
        <h1 className="truncate text-[22px] leading-tight font-bold">
          {title}
        </h1>
        {subtitle && (
          <div className="mt-0.5 text-[12px] text-ink-muted">{subtitle}</div>
        )}
      </div>
      {children}
      {actions && (
        <div className="ml-auto flex items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
