// Ported from desktop-client's budget/goals/displayTemplateMeta.ts (lucide icons).
import type { ComponentType, SVGProps } from 'react';

import { t } from 'i18next';
import {
  CalendarClock,
  ChartPie,
  Equal,
  Flag,
  HandCoins,
  History,
  PiggyBank,
  RefreshCw,
  Share2,
} from 'lucide-react';

import type { DisplayTemplateType } from './constants';

type IconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { className?: string }
>;

export type DisplayTemplateMeta = {
  label: string;
  description: string;
  icon: IconComponent;
};

export function getDisplayTemplateMeta(
  displayType: DisplayTemplateType,
): DisplayTemplateMeta {
  switch (displayType) {
    case 'fixed':
      return {
        label: t('Fixed amount'),
        description: t('Add a set amount every month, week, day, or year.'),
        icon: PiggyBank,
      };
    case 'schedule':
      return {
        label: t('Cover schedule'),
        description: t('Save up for a scheduled transaction.'),
        icon: CalendarClock,
      };
    case 'by':
      return {
        label: t('Save by date'),
        description: t(
          'Spread a target amount across the months until a deadline.',
        ),
        icon: HandCoins,
      };
    case 'percentage':
      return {
        label: t('% of income'),
        description: t("A share of this month's or last month's income."),
        icon: ChartPie,
      };
    case 'historical':
      return {
        label: t('From history'),
        description: t(
          'Use past months: average, a specific month, or a copy.',
        ),
        icon: History,
      };
    case 'limit':
      return {
        label: t('Balance cap'),
        description: t(
          'Stop budgeting to this category once the balance reaches a cap.',
        ),
        icon: Equal,
      };
    case 'refill':
      return {
        label: t('Refill to cap'),
        description: t(
          'Top the category back up to the balance cap each month.',
        ),
        icon: RefreshCw,
      };
    case 'remainder':
      return {
        label: t('Whatever is left'),
        description: t(
          'Split any remaining To Budget across these categories.',
        ),
        icon: Share2,
      };
    case 'goal':
      return {
        label: t('Long-term goal'),
        description: t(
          'Set a long-term savings target. This changes the coloring of the balance on the budget page to be based on progress towards the target rather than the current month funding progress.',
        ),
        icon: Flag,
      };
    default:
      displayType satisfies never;
      throw new Error(`Unknown display type: ${String(displayType)}`);
  }
}
