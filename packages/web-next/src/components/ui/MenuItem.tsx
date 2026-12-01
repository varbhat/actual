import type { ReactNode } from 'react';

import { Menu as MMenu } from '@mantine/core';

import { cn } from './cn';
import { Keycaps } from './Keycaps';

export function MenuItem({
  children,
  icon,
  shortcut,
  danger,
  onClick,
  disabled,
}: {
  children: ReactNode;
  icon?: ReactNode;
  shortcut?: string[];
  danger?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <MMenu.Item
      onClick={onClick}
      disabled={disabled}
      leftSection={icon}
      rightSection={shortcut ? <Keycaps keys={shortcut} /> : undefined}
      className={cn(danger && 'text-danger')}
    >
      {children}
    </MMenu.Item>
  );
}
