import type { ReactElement, ReactNode } from 'react';

// Anchored popover card (YNAB style) built on Mantine's headless Popover.
import { Popover as MPopover } from '@mantine/core';
import type { FloatingPosition } from '@mantine/core';

import { cn } from './cn';

type Props = {
  target: ReactElement;
  children: ReactNode;
  opened?: boolean;
  onChange?: (opened: boolean) => void;
  position?: FloatingPosition;
  width?: number | 'target';
  className?: string;
  withArrow?: boolean;
  trapFocus?: boolean;
};

export function Popover({
  target,
  children,
  opened,
  onChange,
  position = 'bottom',
  width,
  className,
  withArrow = true,
  trapFocus = true,
}: Props) {
  return (
    <MPopover
      opened={opened}
      onChange={onChange}
      position={position}
      width={width}
      withArrow={withArrow}
      arrowSize={12}
      shadow="none"
      trapFocus={trapFocus}
      returnFocus
      withinPortal
      zIndex={450} // above dialogs (400/401), below toasts (500)
      classNames={{
        dropdown: cn(
          'absolute rounded-xl border border-line bg-canvas p-3 text-ink shadow-pop outline-none',
          className,
        ),
        arrow: 'border border-line bg-canvas',
      }}
    >
      <MPopover.Target>
        {/* Mantine anchors via the target's ref. A component that doesn't pass
            its ref to the DOM (e.g. FilterChip) would leave the dropdown at the
            top-left of the screen, so wrap those in a measurable span. */}
        {typeof target.type === 'string' ? (
          target
        ) : (
          <span className="inline-flex max-w-full">{target}</span>
        )}
      </MPopover.Target>
      <MPopover.Dropdown>{children}</MPopover.Dropdown>
    </MPopover>
  );
}
