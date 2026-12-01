// Actual's unpinned ("floating") sidebar: hidden until the pointer reaches the
// left edge, then slides over the page; leaves again when the pointer goes.
import { useState } from 'react';
import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

export function FloatingSidebar({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        aria-hidden
        className="fixed inset-y-0 left-0 z-[150] w-2"
        onPointerEnter={() => setOpen(true)}
      />
      <div
        onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        className={cn(
          'fixed inset-y-0 left-0 z-[160] shadow-dialog transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {children}
      </div>
    </>
  );
}
