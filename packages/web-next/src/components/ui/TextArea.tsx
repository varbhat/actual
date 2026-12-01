import type { TextareaHTMLAttributes } from 'react';
import { forwardRef } from 'react';

import { cn } from './cn';
import { inputClass } from './inputClass';

export const TextArea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextArea({ className, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(inputClass, 'h-auto min-h-20 py-2', className)}
      {...rest}
    />
  );
});
