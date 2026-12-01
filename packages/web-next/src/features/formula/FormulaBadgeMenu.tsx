import type { ReactNode, RefObject } from 'react';

/** Floating card anchored under a clicked formula badge (desktop's BadgeMenuPopover). */
export function FormulaBadgeMenu({
  anchorRect,
  minWidth,
  popoverRef,
  scrollable = true,
  children,
}: {
  anchorRect: DOMRect;
  minWidth: number;
  popoverRef?: RefObject<HTMLDivElement | null>;
  scrollable?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={popoverRef}
      className="fixed z-[460] max-h-[260px] max-w-[320px] rounded-xl border border-line bg-canvas text-ink shadow-pop"
      style={{
        top: anchorRect.bottom + 4,
        left: Math.max(
          8,
          Math.min(anchorRect.left, window.innerWidth - minWidth - 20),
        ),
        minWidth,
        overflowY: scrollable ? 'auto' : 'hidden',
        padding: scrollable ? 4 : 0,
      }}
    >
      {children}
    </div>
  );
}
