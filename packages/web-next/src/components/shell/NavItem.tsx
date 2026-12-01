import type { ReactNode } from 'react';

import { Link, useRouterState } from '@tanstack/react-router';

import { cn } from '#components/ui/cn';

export function NavItem({
  to,
  icon,
  children,
  exact,
}: {
  to: string;
  icon: ReactNode;
  children: ReactNode;
  exact?: boolean;
}) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const active = exact
    ? pathname === to
    : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link
      to={to}
      className={cn(
        'flex h-9 items-center gap-3 rounded-lg px-2.5 text-[14px] font-semibold transition-colors',
        active
          ? 'bg-shell-active text-white'
          : 'text-shell-text hover:bg-shell-hover',
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
