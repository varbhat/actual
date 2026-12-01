import type { ReactNode } from 'react';

import { Link, useRouterState } from '@tanstack/react-router';

import { cn } from '#components/ui/cn';
import { Tooltip } from '#components/ui/Tooltip';

export function RailLink({
  to,
  label,
  icon,
}: {
  to: string;
  label: string;
  icon: ReactNode;
}) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const active = pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Tooltip label={label} position="right">
      <Link
        to={to}
        aria-label={label}
        className={cn(
          'grid size-10 place-items-center rounded-lg',
          active ? 'bg-shell-active' : 'hover:bg-shell-hover',
        )}
      >
        {icon}
      </Link>
    </Tooltip>
  );
}
