// Right-click menu at the pointer position, on Mantine's headless Menu: an
// invisible fixed-position anchor at the pointer is the menu's target, so
// Mantine handles flipping/shifting at screen edges, focus and arrow keys.
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { Menu as MMenu } from '@mantine/core';

import { cn } from './cn';

export type ContextMenuItem = {
  label: ReactNode;
  onClick: () => void;
  danger?: boolean;
  hidden?: boolean;
};

export function ContextMenu({
  x,
  y,
  items,
  onClose,
}: {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const onScroll = () => onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [onClose]);
  // Portalled so the fixed anchor isn't offset by a transformed ancestor
  // (virtualised register rows).
  return createPortal(
    <MMenu
      // Remount for a new pointer position so the dropdown re-anchors.
      key={`${x},${y}`}
      opened
      onChange={opened => !opened && onClose()}
      position="bottom-start"
      offset={2}
      width={220}
      withinPortal
      zIndex={460}
      classNames={{
        dropdown:
          'absolute z-[460] rounded-xl bg-canvas p-1 text-ink shadow-pop ring-1 ring-line',
        item: 'block w-full rounded-lg px-3 py-1.5 text-left text-[13px] data-[hovered]:bg-primary-soft',
      }}
    >
      <MMenu.Target>
        <span
          aria-hidden
          className="pointer-events-none fixed size-0"
          style={{ left: x, top: y }}
        />
      </MMenu.Target>
      <MMenu.Dropdown onContextMenu={e => e.preventDefault()}>
        {items
          .filter(i => !i.hidden)
          .map((i, idx) => (
            <MMenu.Item
              key={idx}
              onClick={i.onClick}
              className={cn(
                i.danger && 'text-danger data-[hovered]:bg-danger-soft',
              )}
            >
              {i.label}
            </MMenu.Item>
          ))}
      </MMenu.Dropdown>
    </MMenu>,
    document.body,
  );
}
