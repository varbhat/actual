import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';

import { AboutSection } from './AboutSection';
import { AdvancedSection } from './AdvancedSection';
import { BudgetTypeSection } from './BudgetTypeSection';
import { CurrencySection } from './CurrencySection';
import { ExportSection } from './ExportSection';
import { FormattingSection } from './FormattingSection';
import { HiddenPagesSection } from './HiddenPagesSection';
import { LanguageSection } from './LanguageSection';
import { ServerSections } from './ServerSections';
import { SidebarSection } from './SidebarSection';
import { StorageSection } from './StorageSection';
import { ThemeSection } from './ThemeSection';

/** YNAB Account Settings layout: a centred column of ruled sections. */
export function SettingsPage() {
  const { t } = useTranslation();
  const nav: Array<[string, string]> = [
    ['about', t('About')],
    ['theme', t('Theme')],
    ['sidebar', t('Sidebar')],
    ['formatting', t('Formatting')],
    ['currency', t('Currency')],
    ['language', t('Language')],
    ['budget-type', t('Budget type')],
    ['server', t('Sync & security')],
    ['export', t('Export data')],
    ['ids', t('Advanced')],
    ['storage', t('Browser storage')],
  ];
  const scroller = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState('about');
  // Scroll-spy: the current section is the last one whose top has scrolled
  // past the top of the page (the last one once scrolled to the bottom).
  const spy = () => {
    const el = scroller.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + 96;
    const present = nav
      .map(([id]) => document.getElementById(id))
      .filter(x => x != null);
    if (!present.length) return;
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
    const active = atEnd
      ? present.at(-1)
      : (present.filter(x => x.getBoundingClientRect().top <= top).at(-1) ??
        present[0]);
    if (active) setCurrent(active.id);
  };
  useEffect(spy);
  return (
    <div
      ref={scroller}
      onScroll={spy}
      className="scrollbar-thin h-full overflow-y-auto"
    >
      <div className="mx-auto flex max-w-[1000px] gap-10 px-6 py-8">
        <nav
          aria-label={t('Settings sections')}
          className="sticky top-8 hidden h-fit w-44 shrink-0 space-y-0.5 lg:block"
        >
          {nav.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                document
                  .getElementById(id)
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              aria-current={current === id ? 'location' : undefined}
              className={cn(
                'block w-full rounded-lg px-3 py-1.5 text-left text-[14px] hover:bg-surface hover:text-ink',
                current === id
                  ? 'bg-primary-soft font-semibold text-primary hover:bg-primary-soft hover:text-primary'
                  : 'text-ink-muted',
              )}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="max-w-[680px] min-w-0 flex-1">
          <h1 className="text-3xl font-bold">
            <Trans>Settings</Trans>
          </h1>
          <AboutSection />
          <ThemeSection />
          <SidebarSection />
          <HiddenPagesSection />
          <FormattingSection />
          <CurrencySection />
          <LanguageSection />
          <BudgetTypeSection />
          <ServerSections />
          <ExportSection />
          <AdvancedSection />
          <StorageSection />
        </div>
      </div>
    </div>
  );
}
