import type { InputHTMLAttributes } from 'react';
import { forwardRef } from 'react';

import { Calculator } from 'lucide-react';

import { cn } from './cn';
import { inputClass } from './inputClass';

/** Amount input with the calculator glyph YNAB shows while editing. Accepts math. */
export const MoneyInput = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function MoneyInput({ className, ...rest }, ref) {
  return (
    <span className="relative block">
      <Calculator
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-ink-faint"
      />
      <input
        ref={ref}
        inputMode="decimal"
        autoComplete="off"
        className={cn(inputClass, 'pl-7 text-right tabular-nums', className)}
        {...rest}
      />
    </span>
  );
});
