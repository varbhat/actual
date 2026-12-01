import { useTranslation } from 'react-i18next';

import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';

import { SIDEBAR_PATHS, useSidebarMenu } from '#lib/sidebarMenu';
import type { SidebarItemId } from '#lib/sidebarMenu';

import { Section } from './Section';

/** Pages hidden from the sidebar stay reachable here (desktop's settings nav). */
export function HiddenPagesSection() {
  const { t } = useTranslation();
  const { items } = useSidebarMenu();
  const labels: Record<SidebarItemId, string> = {
    budget: t('Budget'),
    reports: t('Reports'),
    schedules: t('Schedules'),
    payees: t('Payees'),
    tags: t('Tags'),
    rules: t('Rules'),
    'bank-sync': t('Bank sync'),
  };
  const hidden = items.filter(i => i.hidden);
  if (hidden.length === 0) return null;
  return (
    <Section
      id="hidden-pages"
      title={t('Hidden pages')}
      description={t('Pages you have hidden from the sidebar.')}
    >
      <ul className="divide-y divide-line rounded-xl border border-line">
        {hidden.map(item => (
          <li key={item.id}>
            <Link
              to={SIDEBAR_PATHS[item.id]}
              className="flex items-center justify-between px-3 py-2.5 text-[14px] font-semibold hover:bg-primary-soft"
            >
              {labels[item.id]}
              <ChevronRight className="size-4 text-ink-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
