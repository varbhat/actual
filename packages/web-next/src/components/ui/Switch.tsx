import type { ReactNode } from 'react';

import { Switch as MSwitch } from '@mantine/core';

import { cn } from './cn';

/** On/off setting toggle (YNAB style) on Mantine's headless Switch. */
export function Switch({
  checked,
  onChange,
  label,
  'aria-label': ariaLabel,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  'aria-label'?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <MSwitch
      checked={checked}
      onChange={e => onChange(e.currentTarget.checked)}
      label={label}
      aria-label={ariaLabel}
      disabled={disabled}
      classNames={{
        root: cn('inline-flex', className),
        body: 'flex items-center gap-2',
        track: cn(
          'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-line-strong transition-colors',
          checked && 'bg-primary',
          disabled && 'cursor-not-allowed opacity-50',
        ),
        thumb: cn(
          'absolute left-0.5 size-4 rounded-full bg-thumb shadow-sm transition-transform',
          checked && 'translate-x-4',
        ),
        input: 'peer sr-only',
        label: 'cursor-pointer text-[14px]',
        trackLabel: 'hidden',
      }}
    />
  );
}
