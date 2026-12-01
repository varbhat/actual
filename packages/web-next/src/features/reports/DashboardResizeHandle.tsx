import type { HTMLAttributes, Ref } from 'react';
import type { ResizeHandleAxis } from 'react-grid-layout';

import { cn } from '#components/ui/cn';

/**
 * Resize grip for a dashboard card (react-grid-layout's `handleComponent`;
 * none of the library's CSS is used). Corners show an L-shaped grip; edges
 * are invisible strips that show a bar on hover.
 */
export function DashboardResizeHandle({
  axis,
  handleRef,
  ...events
}: {
  axis: ResizeHandleAxis;
  handleRef: Ref<HTMLElement>;
} & HTMLAttributes<HTMLSpanElement>) {
  // `events`: the mouse/touch handlers react-resizable's DraggableCore
  // injects into the handle; they must reach the DOM element.
  const corner = axis === 'se' || axis === 'sw';
  return (
    <span
      {...events}
      ref={handleRef as Ref<HTMLSpanElement>}
      aria-hidden
      className={cn(
        'absolute z-[5] touch-none',
        corner
          ? 'bottom-1 size-[18px] border-b-[3px] border-primary'
          : 'rounded-full hover:bg-primary/35',
        axis === 'se' &&
          'right-1 cursor-se-resize rounded-br-md border-r-[3px]',
        axis === 'sw' && 'left-1 cursor-sw-resize rounded-bl-md border-l-[3px]',
        axis === 'e' && 'top-6 right-0 bottom-6 w-2 cursor-ew-resize',
        axis === 'w' && 'top-6 bottom-6 left-0 w-2 cursor-ew-resize',
        axis === 's' && 'right-6 bottom-0 left-6 h-2 cursor-ns-resize',
      )}
    />
  );
}
