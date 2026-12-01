import type { ReactElement, ReactNode } from 'react';

// Hover label for icon-only controls, on Mantine's headless Tooltip (shows on
// hover after a short delay, not on touch). The child must forward its ref
// to a DOM element.
import { Tooltip as MTooltip } from '@mantine/core';
import type { FloatingPosition } from '@mantine/core';

export function Tooltip({
  label,
  children,
  position = 'bottom',
  disabled,
}: {
  label: ReactNode;
  children: ReactElement;
  position?: FloatingPosition;
  disabled?: boolean;
}) {
  return (
    <MTooltip
      label={label}
      position={position}
      disabled={disabled || !label}
      openDelay={400}
      offset={6}
      zIndex={500}
      withinPortal
      events={{ hover: true, focus: false, touch: false }}
      classNames={{
        tooltip:
          'pointer-events-none absolute rounded-md bg-[#191a36] px-2 py-1 text-[12px] font-medium whitespace-nowrap text-white shadow-bar',
      }}
    >
      {children}
    </MTooltip>
  );
}
