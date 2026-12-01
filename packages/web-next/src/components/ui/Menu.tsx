import type { ReactElement, ReactNode } from 'react';

// Dropdown menu built on Mantine's headless Menu.
import { Menu as MMenu } from '@mantine/core';
import type { FloatingPosition } from '@mantine/core';

export function Menu({
  target,
  children,
  position = 'bottom-start',
  width = 240,
}: {
  target: ReactElement;
  children: ReactNode;
  position?: FloatingPosition;
  width?: number;
}) {
  return (
    <MMenu
      position={position}
      width={width}
      withinPortal
      zIndex={450} // above dialogs (400/401), below toasts (500)
      classNames={{
        dropdown:
          'absolute rounded-xl border border-line bg-canvas p-1.5 text-ink shadow-pop',
        item: 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] data-[hovered]:bg-surface-2 data-[disabled]:opacity-40',
        itemSection: 'text-ink-muted',
        label:
          'px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-ink-faint uppercase',
        divider: 'my-1 border-t border-line',
      }}
    >
      <MMenu.Target>{target}</MMenu.Target>
      <MMenu.Dropdown>{children}</MMenu.Dropdown>
    </MMenu>
  );
}

export const MenuLabel = MMenu.Label;
export const MenuDivider = MMenu.Divider;
export { MenuItem } from './MenuItem';
export { Keycaps } from './Keycaps';
