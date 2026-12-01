import { Trans, useTranslation } from 'react-i18next';

import { ArrowDown, ArrowUp, Eye, EyeOff, Lock } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { defaultSidebarItems, useSidebarMenu } from '#lib/sidebarMenu';
import type { SidebarItemId } from '#lib/sidebarMenu';

import { selectClass } from './fieldClass';
import { Section } from './Section';
import { SettingRow } from './SettingRow';

export function SidebarSection() {
  const { t } = useTranslation();
  const { items, startPage, saveItems, saveStartPage } = useSidebarMenu();
  const labels: Record<SidebarItemId, string> = {
    budget: t('Budget'),
    reports: t('Reports'),
    schedules: t('Schedules'),
    payees: t('Payees'),
    tags: t('Tags'),
    rules: t('Rules'),
    'bank-sync': t('Bank sync'),
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    saveItems(next);
  };
  return (
    <Section
      id="sidebar"
      title={t('Sidebar')}
      description={t(
        'Choose which pages appear in the sidebar and in what order. Hidden pages stay available from Settings.',
      )}
      action={
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            saveItems(defaultSidebarItems());
            saveStartPage('budget');
          }}
        >
          <Trans>Reset to default</Trans>
        </Button>
      }
    >
      <ul className="divide-y divide-line rounded-xl border border-line">
        {items.map((item, i) => (
          <li
            key={item.id}
            className="flex items-center gap-2 px-3 py-2 text-[14px]"
          >
            <span
              className={
                item.hidden ? 'flex-1 text-ink-faint' : 'flex-1 font-semibold'
              }
            >
              {labels[item.id]}
            </span>
            {item.id === 'budget' ? (
              <Lock
                aria-label={t('Always shown')}
                className="size-4 text-ink-faint"
              />
            ) : (
              <button
                type="button"
                aria-label={
                  item.hidden
                    ? t('Show {{page}}', { page: labels[item.id] })
                    : t('Hide {{page}}', { page: labels[item.id] })
                }
                onClick={() =>
                  saveItems(
                    items.map(x =>
                      x.id === item.id ? { ...x, hidden: !x.hidden } : x,
                    ),
                  )
                }
                className="rounded-md p-1 text-ink-muted hover:bg-surface-2"
              >
                {item.hidden ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            )}
            <button
              type="button"
              aria-label={t('Move up')}
              disabled={i === 0}
              onClick={() => move(i, -1)}
              className="rounded-md p-1 text-ink-muted hover:bg-surface-2 disabled:opacity-30"
            >
              <ArrowUp className="size-4" />
            </button>
            <button
              type="button"
              aria-label={t('Move down')}
              disabled={i === items.length - 1}
              onClick={() => move(i, 1)}
              className="rounded-md p-1 text-ink-muted hover:bg-surface-2 disabled:opacity-30"
            >
              <ArrowDown className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <SettingRow
        label={t('Start page')}
        hint={t('The page that opens with the budget.')}
      >
        <select
          aria-label={t('Start page')}
          className={selectClass}
          value={startPage}
          onChange={e => saveStartPage(e.target.value as SidebarItemId)}
        >
          {items
            .filter(i => !i.hidden)
            .map(i => (
              <option key={i.id} value={i.id}>
                {labels[i.id]}
              </option>
            ))}
        </select>
      </SettingRow>
    </Section>
  );
}
