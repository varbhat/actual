import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

/** A dashboard card. In edit mode the header is the drag handle (`.widget-drag-handle`, see DashboardGrid). */
export function WidgetFrame({
  title,
  menu,
  editing,
  onOpen,
  children,
  className,
}: {
  title: ReactNode;
  menu?: ReactNode;
  editing: boolean;
  onOpen?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'group relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-canvas shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_var(--color-line)]',
        editing && 'ring-2 ring-primary/30',
        className,
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center gap-2 px-4 pt-3',
          editing && 'widget-drag-handle cursor-move touch-none select-none',
        )}
      >
        {onOpen && !editing ? (
          <button
            type="button"
            onClick={onOpen}
            className="min-w-0 flex-1 truncate text-left text-[15px] font-bold hover:text-primary"
          >
            {title}
          </button>
        ) : (
          <div className="min-w-0 flex-1 truncate text-[15px] font-bold">
            {title}
          </div>
        )}
        <div
          className={cn(
            'widget-no-drag opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
            editing && 'opacity-100',
          )}
        >
          {menu}
        </div>
      </div>
      <div
        className={cn(
          'min-h-0 flex-1 px-4 pb-3',
          onOpen && !editing && 'cursor-pointer',
        )}
        onClick={editing ? undefined : onOpen}
      >
        {children}
      </div>
    </div>
  );
}
