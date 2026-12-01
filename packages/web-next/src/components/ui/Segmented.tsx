import type { ReactNode } from 'react';

import { SegmentedControl } from '@mantine/core';

import { cn } from './cn';

type Option<V extends string> = {
  value: V;
  label: ReactNode;
  /** Tooltip / accessible name, e.g. for icon-only options. */
  title?: string;
};

/**
 * Pill toggle between a few options (Trend | Stacked, Once | Repeats, …) on
 * Mantine's headless SegmentedControl: radio semantics, keyboard arrows and a
 * sliding indicator, in the app's surface-2 / canvas look.
 */
export function Segmented<V extends string>({
  value,
  onChange,
  options,
  label,
  size = 'md',
  fullWidth = false,
  className,
}: {
  value: V;
  onChange: (value: V) => void;
  options: Array<Option<V>>;
  /** Accessible name of the group. */
  label?: string;
  /** sm = 24px (toolbars), md = 28px, lg = 32px (forms). */
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}) {
  const height =
    size === 'sm'
      ? 'h-6 leading-6'
      : size === 'lg'
        ? 'h-8 leading-8'
        : 'h-7 leading-7';
  return (
    <SegmentedControl
      aria-label={label}
      value={value}
      onChange={v => onChange(v as V)}
      fullWidth={fullWidth}
      transitionDuration={150}
      data={options.map(o => ({
        value: o.value,
        label: o.title ? (
          <span
            title={o.title}
            aria-label={o.title}
            className="inline-flex items-center justify-center"
          >
            {o.label}
          </span>
        ) : (
          o.label
        ),
      }))}
      classNames={{
        root: cn(
          'relative rounded-lg bg-surface-2 p-0.5',
          fullWidth ? 'flex w-full' : 'inline-flex',
          className,
        ),
        // Mantine positions the indicator with a translate that already
        // includes the root padding, so pin it to the padding box origin.
        indicator: 'absolute top-0 left-0 rounded-md bg-raised shadow-sm',
        control: cn('relative z-[1]', fullWidth && 'flex-1'),
        input: 'sr-only',
        label: cn(
          'flex cursor-pointer items-center justify-center rounded-md px-3 text-[13px] font-semibold whitespace-nowrap text-ink-muted data-[active]:text-ink',
          height,
          size === 'sm' && 'min-w-6 px-1.5 text-[12px]',
        ),
      }}
    />
  );
}
