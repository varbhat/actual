import type { AnchorHTMLAttributes } from 'react';

import { cn } from './cn';

/** Link to a page outside the app; always opens in a new tab. */
export function ExternalLink({
  className,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    // oxlint-disable-next-line actual/no-anchor-tag -- external URLs can't use the router Link
    <a
      target="_blank"
      rel="noreferrer"
      className={cn('text-primary hover:underline', className)}
      {...rest}
    >
      {children}
    </a>
  );
}
