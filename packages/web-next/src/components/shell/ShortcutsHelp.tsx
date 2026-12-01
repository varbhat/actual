// Keyboard shortcut sheet (YNAB-style two-column keycap list), opened with "?".
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Dialog } from '#components/ui/Dialog';
import { Keycaps } from '#components/ui/Menu';
import { TextInput } from '#components/ui/TextInput';

let open: (() => void) | null = null;
export function openShortcutsHelp() {
  open?.();
}

export function ShortcutsHelp() {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState('');
  useEffect(() => {
    open = () => setOpened(true);
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (
        e.key === '?' &&
        !/input|textarea|select/i.test(el.tagName) &&
        !el.isContentEditable
      ) {
        setOpened(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      open = null;
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const sections: Array<[string, Array<[string, string[]]>]> = [
    [
      t('General'),
      [
        [t('Open keyboard shortcuts'), ['?']],
        [t('Undo'), ['Ctrl', 'Z']],
        [t('Redo'), ['Ctrl', 'Shift', 'Z']],
        [t('Open command bar'), ['Ctrl', 'K']],
        [t('Go to budget'), ['G', 'B']],
        [t('Go to reports'), ['G', 'R']],
        [t('Go to all accounts'), ['G', 'A']],
        [t('Toggle privacy mode'), ['Ctrl', 'Shift', 'P']],
        [t('Toggle sidebar'), ['Shift', '.']],
      ],
    ],
    [
      t('Budget'),
      [
        [t('Previous / next month'), ['←', '→']],
        [t('Jump to current month'), ['0']],
        [t('Overwrite with templates'), ['Shift', 'T']],
        [t('Move between rows'), ['↑', '↓']],
        [t('Edit budgeted amount'), ['Enter']],
        [t('Math in amounts'), ['+', '-', '*', '/']],
      ],
    ],
    [
      t('Accounts'),
      [
        [t('Add transaction'), ['T']],
        [t('Bank sync'), ['Ctrl', 'B']],
        [t('Import transactions'), ['Ctrl', 'I']],
        [t('Search'), ['Ctrl', 'F']],
        [t('Filter (nothing selected)'), ['F']],
        [t('Next / previous transaction'), ['J', 'K']],
        [t('Next / previous transaction'), ['↓', '↑']],
        [t('Toggle selection of current transaction'), ['Space']],
        [t('Select up to current transaction'), ['Shift', 'Space']],
        [t('Edit current transaction'), ['Enter']],
        [t('Select all'), ['Ctrl', 'A']],
        [t('Deselect all'), ['Esc']],
        [t('Delete selected'), ['Delete']],
        [t('Next / previous field'), ['Tab']],
        [t('Save and add another'), ['Ctrl', 'Enter']],
      ],
    ],
    [
      t('Selected transactions'),
      [
        [t('Set date'), ['E']],
        [t('Set payee'), ['P']],
        [t('Set notes'), ['N']],
        [t('Set category'), ['C']],
        [t('Set amount'), ['M']],
        [t('Set account'), ['A']],
        [t('Toggle cleared'), ['L']],
        [t('Link or view schedule'), ['S']],
        [t('Show only selected'), ['F']],
        [t('Duplicate'), ['U']],
        [t('Delete'), ['D']],
        [t('Merge'), ['G']],
        [t('Make transfer'), ['R']],
      ],
    ],
  ];

  const query = search.trim().toLowerCase();
  const filtered = sections
    .map(
      ([title, rows]) =>
        [
          title,
          query
            ? rows.filter(
                ([label, keys]) =>
                  label.toLowerCase().includes(query) ||
                  title.toLowerCase().includes(query) ||
                  keys.join(' ').toLowerCase().includes(query),
              )
            : rows,
        ] as const,
    )
    .filter(([, rows]) => rows.length > 0);

  return (
    <Dialog
      opened={opened}
      onClose={() => {
        setOpened(false);
        setSearch('');
      }}
      title={t('Keyboard shortcuts')}
      size={760}
    >
      <div className="space-y-6">
        <TextInput
          type="search"
          autoFocus
          aria-label={t('Search shortcuts')}
          placeholder={t('Search shortcuts')}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {filtered.length === 0 && (
          <p className="text-center text-[14px] text-ink-muted">
            {t('No shortcuts match "{{search}}".', { search: search.trim() })}
          </p>
        )}
        {filtered.map(([title, rows]) => (
          <section key={title}>
            <h3 className="mb-2 text-[15px] font-bold">{title}</h3>
            <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {rows.map(([label, k]) => (
                <div
                  key={`${label}-${k.join('+')}`}
                  className="flex items-center justify-between border-b border-line py-2 text-[13px]"
                >
                  <span>{label}</span>
                  <Keycaps keys={k} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Dialog>
  );
}
