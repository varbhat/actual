import type { ReactNode } from 'react';

import { cn } from '#components/ui/cn';

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-2xl bg-canvas p-5 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_var(--color-line)]',
        className,
      )}
    >
      {children}
    </section>
  );
}
