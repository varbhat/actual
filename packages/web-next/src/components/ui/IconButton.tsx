import type { ButtonHTMLAttributes } from 'react';
import { forwardRef } from 'react';

import { cn } from './cn';
import { Tooltip } from './Tooltip';

export const IconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    label: string;
    size?: 'sm' | 'md';
    tone?: 'default' | 'shell';
  }
>(function IconButton(
  {
    label,
    size = 'md',
    tone = 'default',
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <Tooltip label={label}>
      <button
        ref={ref}
        type={type}
        aria-label={label}
        className={cn(
          'inline-flex items-center justify-center rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-40',
          size === 'sm' ? 'size-7' : 'size-9',
          tone === 'shell'
            ? 'text-shell-muted hover:bg-shell-hover hover:text-shell-text'
            : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    </Tooltip>
  );
});
