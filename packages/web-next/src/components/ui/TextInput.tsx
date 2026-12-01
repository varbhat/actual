import type { InputHTMLAttributes } from 'react';
import { forwardRef } from 'react';

import { cn } from './cn';
import { inputClass } from './inputClass';

export const TextInput = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function TextInput({ className, ...rest }, ref) {
  return <input ref={ref} className={cn(inputClass, className)} {...rest} />;
});
