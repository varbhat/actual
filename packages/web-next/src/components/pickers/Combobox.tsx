import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { Trans } from 'react-i18next';

import { Combobox, useCombobox } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/Input';
import { FullPicker } from '#features/mobile/FullPicker';
import { useAutoFocus } from '#lib/useAutoFocus';

import { Option } from './ComboOptionRow';

export type ComboOption = {
  value: string;
  label: string;
  group?: string;
  right?: ReactNode;
  icon?: ReactNode;
  /** Extra text that should match searches (e.g. group name). */
  keywords?: string;
};

type Props = {
  options: ComboOption[];
  value: string | null;
  onChange: (value: string | null, option?: ComboOption) => void;
  placeholder?: string;
  header?: ReactNode;
  footer?: ReactNode;
  /** Offer "Create “x”" when the search has no exact match. */
  onCreate?: (text: string) => void;
  createLabel?: (text: string) => string;
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
  dropdownWidth?: number;
  openOnFocus?: boolean;
  selectedSection?: string;
  'aria-label'?: string;
};

export function ComboboxField({
  options,
  value,
  onChange,
  placeholder,
  header,
  footer,
  onCreate,
  createLabel = t => `Create "${t}"`,
  autoFocus,
  className,
  inputClassName,
  dropdownWidth = 340,
  openOnFocus = true,
  selectedSection,
  'aria-label': ariaLabel,
}: Props) {
  const focusRef = useAutoFocus<HTMLInputElement>(!!autoFocus);
  const store = useCombobox({
    onDropdownClose: () => store.resetSelectedOption(),
  });
  const selected = options.find(o => o.value === value) ?? null;
  const [search, setSearch] = useState<string | null>(null);
  const text = search ?? selected?.label ?? '';

  const filtered = useMemo(() => {
    const q = (search ?? '').trim().toLowerCase();
    if (!q) return options;
    return options.filter(o =>
      `${o.label} ${o.group ?? ''} ${o.keywords ?? ''}`
        .toLowerCase()
        .includes(q),
    );
  }, [options, search]);

  const groups = useMemo(() => {
    const map = new Map<string, ComboOption[]>();
    for (const o of filtered) {
      const key = o.group ?? '';
      map.set(key, [...(map.get(key) ?? []), o]);
    }
    return [...map.entries()];
  }, [filtered]);

  const trimmed = (search ?? '').trim();
  const exact = options.some(
    o => o.label.toLowerCase() === trimmed.toLowerCase(),
  );

  // Touch phones: a dropdown under the field ends up half-hidden by the
  // on-screen keyboard and can't be scrolled (swipes reach the page behind),
  // so open the full-screen picker the mobile editors use instead.
  const phone = useMediaQuery(
    '(pointer: coarse) and (max-width: 768px)',
    false,
    {
      getInitialValueInEffect: false,
    },
  );
  const [picking, setPicking] = useState(false);
  if (phone) {
    return (
      <>
        <button
          type="button"
          aria-label={ariaLabel}
          aria-haspopup="dialog"
          onClick={() => setPicking(true)}
          className={cn(
            inputClass,
            'flex h-8 items-center text-left',
            !selected && 'text-ink-faint',
            inputClassName,
            className,
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            {selected?.label ?? placeholder ?? ''}
          </span>
        </button>
        {picking && (
          <FullPicker
            inline
            title={ariaLabel ?? placeholder ?? ''}
            options={options}
            value={value}
            placeholder={placeholder}
            top={header}
            onClose={() => setPicking(false)}
            onPick={v => {
              onChange(
                v,
                options.find(o => o.value === v),
              );
              setPicking(false);
            }}
            onCreate={
              onCreate
                ? text => {
                    onCreate(text);
                    setPicking(false);
                  }
                : undefined
            }
          />
        )}
      </>
    );
  }

  return (
    <Combobox
      store={store}
      width={dropdownWidth}
      position="bottom-start"
      withinPortal
      zIndex={450}
      onOptionSubmit={val => {
        if (val === '__create__') {
          onCreate?.(trimmed);
        } else {
          onChange(
            val,
            options.find(o => o.value === val),
          );
        }
        setSearch(null);
        store.closeDropdown();
      }}
      classNames={{
        dropdown:
          'absolute rounded-xl border border-line bg-canvas text-ink shadow-pop overflow-hidden',
        option:
          'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] data-[combobox-selected]:bg-surface-2 hover:bg-surface-2',
        group: 'pb-1',
        groupLabel:
          'block px-3 pt-2 pb-1 text-[11px] font-semibold text-ink-muted',
        empty: 'px-3 py-3 text-[13px] text-ink-muted',
      }}
    >
      <Combobox.Target>
        <input
          aria-label={ariaLabel}
          ref={focusRef}
          className={cn(inputClass, 'h-8', inputClassName, className)}
          placeholder={placeholder}
          value={text}
          onChange={e => {
            setSearch(e.currentTarget.value);
            store.openDropdown();
            // Highlight the first match so Enter picks it (YNAB behaviour).
            requestAnimationFrame(() => store.selectFirstOption());
          }}
          onFocus={e => {
            e.currentTarget.select();
            if (openOnFocus) store.openDropdown();
          }}
          onClick={() => store.openDropdown()}
          onKeyDown={e => {
            // Let the dropdown own Enter/Escape while it is open, so parent
            // forms don't submit or close.
            if (
              store.dropdownOpened &&
              (e.key === 'Enter' || e.key === 'Escape')
            ) {
              e.stopPropagation();
            }
            if (store.dropdownOpened && e.key === 'Tab') {
              const first = filtered[0];
              if (first && search) onChange(first.value, first);
            }
          }}
          onBlur={() => {
            store.closeDropdown();
            setSearch(null);
          }}
        />
      </Combobox.Target>
      <Combobox.Dropdown>
        {header}
        <Combobox.Options className="scrollbar-thin max-h-80 overflow-y-auto p-1.5">
          {onCreate && trimmed && !exact && (
            <Combobox.Option
              value="__create__"
              className="font-semibold text-primary"
            >
              ⊕ {createLabel(trimmed)}
            </Combobox.Option>
          )}
          {selected && selectedSection && !search && (
            <Combobox.Group label={selectedSection}>
              <Combobox.Option value={selected.value} active>
                <span className="text-primary">✓</span>
                {selected.icon}
                <span className="min-w-0 flex-1 truncate">
                  {selected.label}
                </span>
                {selected.right}
              </Combobox.Option>
            </Combobox.Group>
          )}
          {groups.length === 0 && (
            <Combobox.Empty>
              <Trans>No matches</Trans>
            </Combobox.Empty>
          )}
          {groups.map(([group, list]) =>
            group ? (
              <Combobox.Group key={group} label={group}>
                {list.map(o => (
                  <Option key={o.value} option={o} />
                ))}
              </Combobox.Group>
            ) : (
              list.map(o => <Option key={o.value} option={o} />)
            ),
          )}
        </Combobox.Options>
        {footer && <div className="border-t border-line p-2">{footer}</div>}
      </Combobox.Dropdown>
    </Combobox>
  );
}
